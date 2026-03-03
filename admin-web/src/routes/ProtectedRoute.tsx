import React from 'react';
import { Navigate } from 'react-router-dom';
import { getAdminToken } from '../features/auth/auth.store';
import { paths } from './paths';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  return getAdminToken() ? <>{children}</> : <Navigate to={paths.login} replace />;
}