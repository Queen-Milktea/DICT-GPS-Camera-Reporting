import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchReportDetail } from '../features/reports/reports.api';
import { ReportItem } from '../features/reports/reports.types';
import { fileUrl } from '../lib/api';
import { ImageModal } from '../components/ImageModal';

export default function ReportDetail() {
  const { id } = useParams();
  const [report, setReport] = useState<ReportItem | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchReportDetail(id).then(setReport);
  }, [id]);

  if (!report) return <div className="panel" style={{ padding: 16 }}>Loading...</div>;

  return (
    <div className="panel" style={{ display: 'grid', gap: 12, padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>Report Detail</h2>
      <img src={fileUrl(report.imageUrl)} alt="stamped" style={{ width: '100%', maxWidth: 700, borderRadius: 8, cursor: 'zoom-in' }} onClick={() => setOpen(true)} />
      <ImageModal open={open} src={fileUrl(report.imageUrl)} onClose={() => setOpen(false)} />
      <div><strong>Project:</strong> {report.project?.name || '-'}</div>
      <div><strong>Event:</strong> {report.eventType}</div>
      <div><strong>Description:</strong> {report.description || '-'}</div>
      <div><strong>Address:</strong> {report.address}</div>
      <div><strong>Coordinates:</strong> {report.lat}, {report.lng}</div>
      <div><strong>Captured At:</strong> {new Date(report.capturedAt).toLocaleString()}</div>
      <div className="panel" style={{ padding: 12 }}>
        <h3 style={{ marginTop: 0 }}>Employee Profile</h3>
        <div>Full Name: {report.employee?.fullName}</div>
        <div>Employee No: {report.employee?.employeeNo}</div>
        <div>Email: {report.employee?.email}</div>
      </div>
    </div>
  );
}