import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { clearAdminToken } from '../lib/auth';

export function AppShell() {
  const navigate = useNavigate();

  const onLogout = () => {
    clearAdminToken();
    navigate('/login');
  };

  return (
    <div style={{ fontFamily: 'Segoe UI, sans-serif', minHeight: '100vh', background: '#f8fafc' }}>
      <header style={{ background: '#0f172a', color: 'white', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <strong>DICT Admin</strong>
          <Link to="/reports" style={{ color: 'white' }}>Reports</Link>
          <Link to="/employees" style={{ color: 'white' }}>Employees</Link>
        </div>
        <button onClick={onLogout} style={{ border: 0, borderRadius: 6, padding: '8px 10px', cursor: 'pointer' }} title="Logout">
          ? Logout
        </button>
      </header>
      <main style={{ padding: 20 }}>
        <Outlet />
      </main>
    </div>
  );
}