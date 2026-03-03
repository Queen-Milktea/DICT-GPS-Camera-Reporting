import React, { useEffect, useState } from 'react';
import { createProject, deleteProject, fetchProjects, updateProject } from '../features/reports/reports.api';
import { ProjectItem } from '../features/reports/reports.types';

export default function Projects() {
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');

  const load = async () => setItems(await fetchProjects());

  useEffect(() => { load(); }, []);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createProject({ name, code: code || undefined, description, isActive: true });
    setName(''); setCode(''); setDescription('');
    await load();
  };

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div className="panel" style={{ padding: 14 }}>
        <h2 style={{ marginTop: 0 }}>Projects</h2>
        <form onSubmit={onCreate} style={{ display: 'grid', gap: 8, maxWidth: 520 }}>
          <input placeholder="Project Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <input placeholder="Code" value={code} onChange={(e) => setCode(e.target.value)} />
          <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          <button type="submit">Create Project</button>
        </form>
      </div>

      <div className="panel" style={{ padding: 14 }}>
        <table>
          <thead><tr><th>Name</th><th>Code</th><th>Description</th><th>Active</th><th>Actions</th></tr></thead>
          <tbody>{items.map((p) => <ProjectRow key={p._id} item={p} onChanged={load} />)}</tbody>
        </table>
      </div>
    </div>
  );
}

function ProjectRow({ item, onChanged }: { item: ProjectItem; onChanged: () => Promise<void> }) {
  const [name, setName] = useState(item.name);
  const [code, setCode] = useState(item.code || '');
  const [description, setDescription] = useState(item.description || '');
  const [isActive, setIsActive] = useState(item.isActive);

  return (
    <tr>
      <td><input value={name} onChange={(e) => setName(e.target.value)} /></td>
      <td><input value={code} onChange={(e) => setCode(e.target.value)} /></td>
      <td><input value={description} onChange={(e) => setDescription(e.target.value)} /></td>
      <td><input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} /></td>
      <td style={{ display: 'flex', gap: 8 }}>
        <button onClick={async () => { await updateProject(item._id, { name, code: code || undefined, description, isActive }); await onChanged(); }}>Save</button>
        <button onClick={async () => { await deleteProject(item._id); await onChanged(); }}>Delete</button>
      </td>
    </tr>
  );
}