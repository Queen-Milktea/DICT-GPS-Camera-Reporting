import { api } from '../../lib/api';

export type AdminProject = {
  _id: string;
  name: string;
  code?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
};

export type AdminEmployee = {
  _id: string;
  employeeNo: string;
  fullName: string;
  email: string;
  createdAt: string;
  assignedProjects?: Array<{ _id: string; name: string; code?: string }>;
};

export type AdminReport = {
  _id: string;
  eventType: string;
  description: string;
  imageUrl: string;
  lat: number;
  lng: number;
  address: string;
  capturedAt: string;
  createdAt: string;
  employee: {
    _id: string;
    fullName: string;
    employeeNo: string;
    email: string;
  };
  project?: {
    _id: string;
    name: string;
    code?: string;
    description?: string;
  };
};

export async function fetchAdminReports(filters?: { eventType?: string; projectId?: string; employeeQ?: string }) {
  const { data } = await api.get('/admin/reports', { params: filters || {} });
  return (data.items || []) as AdminReport[];
}

export async function fetchAdminReportDetail(id: string) {
  const { data } = await api.get(`/admin/reports/${id}`);
  return data.report as AdminReport;
}

export async function fetchAdminEmployees(q?: string) {
  const { data } = await api.get('/admin/employees', { params: { q } });
  return (data.items || []) as AdminEmployee[];
}

export async function createAdminEmployee(payload: {
  employeeNo: string;
  fullName: string;
  email: string;
  password?: string;
  assignedProjectIds?: string[];
}) {
  const { data } = await api.post('/admin/employees', payload);
  return data as { tempPassword?: string };
}

export async function assignAdminEmployeeProjects(employeeId: string, projectIds: string[]) {
  const { data } = await api.put(`/admin/employees/${employeeId}/projects`, { projectIds });
  return data;
}

export async function fetchAdminProjects() {
  const { data } = await api.get('/admin/projects');
  return (data.items || []) as AdminProject[];
}

export async function createAdminProject(payload: { name: string; code?: string; description?: string; isActive?: boolean }) {
  const { data } = await api.post('/admin/projects', payload);
  return data.project as AdminProject;
}

export async function updateAdminProject(projectId: string, payload: { name: string; code?: string; description?: string; isActive?: boolean }) {
  const { data } = await api.put(`/admin/projects/${projectId}`, payload);
  return data.project as AdminProject;
}

export async function deleteAdminProject(projectId: string) {
  const { data } = await api.delete(`/admin/projects/${projectId}`);
  return data;
}

