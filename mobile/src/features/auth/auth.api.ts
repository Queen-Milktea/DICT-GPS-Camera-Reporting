import { api } from '../../lib/api';

export type ProjectSummary = {
  _id: string;
  name: string;
  code?: string;
  description?: string;
};

export type AuthProfile = {
  id: string;
  employeeNo: string | null;
  fullName: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYEE';
  assignedProjects: ProjectSummary[];
};

export async function loginApi(email: string, password: string) {
  const { data } = await api.post('/auth/login', { email, password });
  return data as { token: string; role: 'ADMIN' | 'EMPLOYEE'; profile: AuthProfile };
}

export async function registerEmployeeApi(payload: { fullName: string; email: string; password: string }) {
  const { data } = await api.post('/auth/register-employee', payload);
  return data as {
    message: string;
    email: string;
    verificationSentVia: 'smtp' | 'console';
    devVerificationCode?: string;
  };
}

export async function verifyEmployeeEmailApi(payload: { email: string; code: string }) {
  const { data } = await api.post('/auth/verify-employee-email', payload);
  return data as { message: string };
}

export async function resendEmployeeVerificationApi(payload: { email: string }) {
  const { data } = await api.post('/auth/resend-employee-verification', payload);
  return data as { message: string; verificationSentVia: 'smtp' | 'console'; devVerificationCode?: string };
}

export async function meApi() {
  const { data } = await api.get('/auth/me');
  return data.profile as AuthProfile;
}

export async function employeeProjectsApi() {
  const { data } = await api.get('/employee/projects');
  return (data.items || []) as ProjectSummary[];
}