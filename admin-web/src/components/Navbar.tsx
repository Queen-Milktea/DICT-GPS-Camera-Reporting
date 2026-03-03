import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearAdminToken } from '../features/auth/auth.store';
import { paths } from '../routes/paths';

export function Navbar() {
  const navigate = useNavigate();
  const onLogout = () => {
    clearAdminToken();
    navigate(paths.login);
  };

  return (
    <header
      style={{
        padding: '12px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid rgba(151,185,255,0.25)',
        background: 'rgba(4, 15, 42, 0.82)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
        <img src="/dict-logo.png" alt="DICT" style={{ width: 48, height: 48, borderRadius: 999 }} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <strong style={{ letterSpacing: 0.5 }}>DICT GPS Camera Reporting</strong>
          <small style={{ color: '#9eb6ea' }}>Admin Dashboard</small>
        </div>
        <Link to={paths.reports}>Reports</Link>
        <Link to={paths.employees}>Employees</Link>
        <Link to={paths.projects}>Projects</Link>
      </div>
      <button onClick={onLogout} style={{ padding: '9px 14px' }}>Logout</button>
    </header>
  );
}