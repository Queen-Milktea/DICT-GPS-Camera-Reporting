import React from 'react';
import { Link } from 'react-router-dom';
import { ReportItem } from '../features/reports/reports.types';
import { fileUrl } from '../lib/api';

export function ReportTable({ items }: { items: ReportItem[] }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Thumbnail</th>
          <th>Event</th>
          <th>Project</th>
          <th>Captured At</th>
          <th>Address</th>
          <th>Captured by</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item._id}>
            <td><img src={fileUrl(item.imageUrl)} alt="thumb" style={{ width: 90, height: 65, objectFit: 'cover', borderRadius: 8 }} /></td>
            <td>{item.eventType}</td>
            <td>{item.project?.name || '-'}</td>
            <td>{new Date(item.capturedAt).toLocaleString()}</td>
            <td>{item.address}</td>
            <td>Captured by: {item.employee?.fullName} ({item.employee?.employeeNo})</td>
            <td><Link to={`/reports/${item._id}`}>View</Link></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}