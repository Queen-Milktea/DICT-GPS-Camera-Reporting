import React, { useEffect, useMemo, useState } from 'react';
import { assignEmployeeProjects, createEmployee, fetchEmployees, fetchProjects } from '../features/reports/reports.api';
import { EmployeeItem, ProjectItem } from '../features/reports/reports.types';

export default function Employees() {
  const [employeeNo, setEmployeeNo] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [search, setSearch] = useState('');
  const [tempPassword, setTempPassword] = useState('');
  const [items, setItems] = useState<EmployeeItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [selectedCreateProjects, setSelectedCreateProjects] = useState<string[]>([]);

  useMemo(() => new Map(projects.map((p) => [p._id, p.name])), [projects]);

  const load = async () => {
    const [emps, projs] = await Promise.all([fetchEmployees(search || undefined), fetchProjects()]);
    setItems(emps);
    setProjects(projs);
  };

  useEffect(() => { load(); }, []);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = await createEmployee({ employeeNo, fullName, email, password: password || undefined, assignedProjectIds: selectedCreateProjects });
    setTempPassword(data.tempPassword || '');
    setEmployeeNo(''); setFullName(''); setEmail(''); setPassword(''); setSelectedCreateProjects([]);
    await load();
  };

  const onAssign = async (employeeId: string, projectIds: string[]) => {
    await assignEmployeeProjects(employeeId, projectIds);
    await load();
  };

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div className="panel" style={{ padding: 14 }}>
        <h2 style={{ marginTop: 0 }}>Employees</h2>
        <form onSubmit={onCreate} style={{ display: 'grid', gap: 8, maxWidth: 620 }}>
          <h3 style={{ margin: '4px 0' }}>Create Employee</h3>
          <input placeholder="Employee No" value={employeeNo} onChange={(e) => setEmployeeNo(e.target.value)} required />
          <input placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input placeholder="Password (optional)" value={password} onChange={(e) => setPassword(e.target.value)} />
          <label>Assign Projects</label>
          <select multiple value={selectedCreateProjects} onChange={(e) => setSelectedCreateProjects(Array.from(e.target.selectedOptions).map((o) => o.value))} style={{ minHeight: 120 }}>
            {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
          <button type="submit">Create</button>
          {tempPassword ? <div style={{ color: '#9de8ca' }}>Generated temp password: <strong>{tempPassword}</strong></div> : null}
        </form>
      </div>

      <div className="panel" style={{ padding: 14 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <input placeholder="Search by name/employeeNo/email" value={search} onChange={(e) => setSearch(e.target.value)} />
          <button onClick={load}>Search</button>
        </div>

        <table>
          <thead><tr><th>Employee No</th><th>Full Name</th><th>Email</th><th>Assigned Projects</th><th>Manage</th><th>Created</th></tr></thead>
          <tbody>
            {items.map((i) => {
              const assignedIds = (i.assignedProjects || []).map((p) => p._id);
              return (
                <tr key={i._id}>
                  <td>{i.employeeNo}</td>
                  <td>{i.fullName}</td>
                  <td>{i.email}</td>
                  <td>{(i.assignedProjects || []).map((p) => p.name).join(', ') || '-'}</td>
                  <td><EmployeeProjectAssign employeeId={i._id} projects={projects} initial={assignedIds} onSave={onAssign} /></td>
                  <td>{new Date(i.createdAt).toLocaleString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EmployeeProjectAssign({ employeeId, projects, initial, onSave }: { employeeId: string; projects: ProjectItem[]; initial: string[]; onSave: (employeeId: string, projectIds: string[]) => Promise<void>; }) {
  const [value, setValue] = useState<string[]>(initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => { setValue(initial); }, [initial.join('|')]);

  return (
    <div style={{ display: 'grid', gap: 6 }}>
      <select multiple value={value} onChange={(e) => setValue(Array.from(e.target.selectedOptions).map((o) => o.value))} style={{ minWidth: 180, minHeight: 90 }}>
        {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
      </select>
      <button onClick={async () => { setSaving(true); try { await onSave(employeeId, value); } finally { setSaving(false); } }} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
    </div>
  );
}