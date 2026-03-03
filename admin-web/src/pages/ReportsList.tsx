import React, { useEffect, useState } from 'react';
import { fetchProjects, fetchReports } from '../features/reports/reports.api';
import { ProjectItem, ReportItem } from '../features/reports/reports.types';
import { Filters } from '../components/Filters';
import { ReportTable } from '../components/ReportTable';

export default function ReportsList() {
  const [items, setItems] = useState<ReportItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [eventType, setEventType] = useState('');
  const [employeeQ, setEmployeeQ] = useState('');
  const [projectId, setProjectId] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const load = async () => {
    setItems(await fetchReports({
      eventType: eventType || undefined,
      employeeQ: employeeQ || undefined,
      projectId: projectId || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    }));
  };

  useEffect(() => {
    load();
    fetchProjects().then(setProjects);
  }, []);

  return (
    <div className="panel" style={{ padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>Reports</h2>
      <Filters
        eventType={eventType}
        employeeQ={employeeQ}
        projectId={projectId}
        projects={projects}
        dateFrom={dateFrom}
        dateTo={dateTo}
        onEventType={setEventType}
        onEmployeeQ={setEmployeeQ}
        onProjectId={setProjectId}
        onDateFrom={setDateFrom}
        onDateTo={setDateTo}
        onApply={load}
      />
      <ReportTable items={items} />
    </div>
  );
}