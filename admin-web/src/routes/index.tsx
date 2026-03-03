import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Login from '../pages/Login';
import ReportsList from '../pages/ReportsList';
import ReportDetail from '../pages/ReportDetail';
import Employees from '../pages/Employees';
import Projects from '../pages/Projects';
import { ProtectedRoute } from './ProtectedRoute';
import { paths } from './paths';
import { Navbar } from '../components/Navbar';

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <main style={{ padding: 20 }}>{children}</main>
      </div>
    </ProtectedRoute>
  );
}

export default function RouterIndex() {
  return (
    <Routes>
      <Route path={paths.login} element={<Login />} />
      <Route path="/" element={<Navigate to={paths.reports} replace />} />
      <Route path={paths.reports} element={<ProtectedLayout><ReportsList /></ProtectedLayout>} />
      <Route path="/reports/:id" element={<ProtectedLayout><ReportDetail /></ProtectedLayout>} />
      <Route path={paths.employees} element={<ProtectedLayout><Employees /></ProtectedLayout>} />
      <Route path={paths.projects} element={<ProtectedLayout><Projects /></ProtectedLayout>} />
    </Routes>
  );
}