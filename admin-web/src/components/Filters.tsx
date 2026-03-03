import React from 'react';
import { ProjectItem } from '../features/reports/reports.types';

export function Filters({
  eventType,
  employeeQ,
  projectId,
  projects,
  dateFrom,
  dateTo,
  onEventType,
  onEmployeeQ,
  onProjectId,
  onDateFrom,
  onDateTo,
  onApply,
}: {
  eventType: string;
  employeeQ: string;
  projectId: string;
  projects: ProjectItem[];
  dateFrom: string;
  dateTo: string;
  onEventType: (v: string) => void;
  onEmployeeQ: (v: string) => void;
  onProjectId: (v: string) => void;
  onDateFrom: (v: string) => void;
  onDateTo: (v: string) => void;
  onApply: () => void;
}) {
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
      <input placeholder="Event type" value={eventType} onChange={(e) => onEventType(e.target.value)} />
      <input placeholder="Employee name/No" value={employeeQ} onChange={(e) => onEmployeeQ(e.target.value)} />
      <select value={projectId} onChange={(e) => onProjectId(e.target.value)}>
        <option value="">All Projects</option>
        {projects.map((p) => (
          <option key={p._id} value={p._id}>{p.name}</option>
        ))}
      </select>
      <input type="date" value={dateFrom} onChange={(e) => onDateFrom(e.target.value)} />
      <input type="date" value={dateTo} onChange={(e) => onDateTo(e.target.value)} />
      <button onClick={onApply}>Apply Filters</button>
    </div>
  );
}