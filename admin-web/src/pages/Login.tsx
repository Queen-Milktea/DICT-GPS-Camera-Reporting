import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginAdmin } from '../features/auth/auth.api';
import { setAdminToken } from '../features/auth/auth.store';
import { paths } from '../routes/paths';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@dict.local');
  const [password, setPassword] = useState('Admin123!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginAdmin(email, password);
      if (data.role !== 'ADMIN') {
        setError('Only admin accounts can access this dashboard.');
        return;
      }
      setAdminToken(data.token);
      navigate(paths.reports);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20 }}>
      <div className="panel" style={{ width: '100%', maxWidth: 460, padding: 24 }}>
        <div style={{ display: 'grid', placeItems: 'center', gap: 8, marginBottom: 14 }}>
          <img src="/dict-logo.png" alt="DICT" style={{ width: 110, height: 110 }} />
          <h2 style={{ margin: 0 }}>Admin Login</h2>
          <small style={{ color: '#9eb6ea' }}>Sign in to manage reports, employees, and projects</small>
        </div>
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 10 }}>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" />
          {error ? <div style={{ color: '#ff9aa8' }}>{error}</div> : null}
          <button type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
      </div>
    </div>
  );
}