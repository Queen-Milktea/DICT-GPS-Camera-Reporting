import React from 'react';
import { Navigate } from 'react-router-dom';
import { getAdminToken } from './auth';

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const token = getAdminToken();
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}