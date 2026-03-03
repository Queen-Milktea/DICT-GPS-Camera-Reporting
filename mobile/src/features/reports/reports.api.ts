import { api } from '../../lib/api';
import { CreateReportPayload, ReportItem } from './reports.types';

export async function uploadReport(payload: CreateReportPayload) {
  const form = new FormData();
  form.append('projectId', payload.projectId);
  form.append('eventType', payload.eventType);
  form.append('description', payload.description || '');
  form.append('lat', String(payload.lat));
  form.append('lng', String(payload.lng));
  form.append('address', payload.address);
  form.append('capturedAt', payload.capturedAt);
  form.append('image', payload.imageFile as any);

  const { data } = await api.post('/reports', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  return data;
}

export async function myReportsApi() {
  const { data } = await api.get('/reports/mine');
  return (data.items || []) as ReportItem[];
}