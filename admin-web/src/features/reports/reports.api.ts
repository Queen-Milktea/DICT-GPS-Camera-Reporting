import { api } from '../../lib/api';
import { EmployeeItem, ProjectItem, ReportItem } from './reports.types';

export async function fetchReports(filters: { eventType?: string; projectId?: string; dateFrom?: string; dateTo?: string; employeeQ?: string }) {
  const { data } = await api.get('/admin/reports', { params: filters });
  return (data.items || []) as ReportItem[];
}

export async function fetchReportDetail(id: string) {
  const { data } = await api.get(`/admin/reports/${id}`);
  return data.report as ReportItem;
}

export async function fetchEmployees(q?: string) {
  const { data } = await api.get('/admin/employees', { params: { q } });
  return (data.items || []) as EmployeeItem[];
}

export async function createEmployee(payload: { employeeNo: string; fullName: string; email: string; password?: string; assignedProjectIds?: string[] }) {
  const { data } = await api.post('/admin/employees', payload);
  return data as { tempPassword?: string };
}

export async function assignEmployeeProjects(employeeId: string, projectIds: string[]) {
  const { data } = await api.put(`/admin/employees/${employeeId}/projects`, { projectIds });
  return data;
}

export async function fetchProjects() {
  const { data } = await api.get('/admin/projects');
  return (data.items || []) as ProjectItem[];
}

export async function createProject(payload: { name: string; code?: string; description?: string; isActive?: boolean }) {
  const { data } = await api.post('/admin/projects', payload);
  return data.project as ProjectItem;
}

export async function updateProject(projectId: string, payload: { name: string; code?: string; description?: string; isActive?: boolean }) {
  const { data } = await api.put(`/admin/projects/${projectId}`, payload);
  return data.project as ProjectItem;
}

export async function deleteProject(projectId: string) {
  const { data } = await api.delete(`/admin/projects/${projectId}`);
  return data;
}