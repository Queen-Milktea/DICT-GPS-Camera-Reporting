import { Report } from '../models/Report';

export function createReport(data: {
  employee: string;
  project: string;
  eventType: string;
  description?: string;
  imageUrl: string;
  lat: number;
  lng: number;
  address: string;
  capturedAt: Date;
}) {
  return Report.create(data);
}

export function findReportsByEmployee(employeeId: string, skip: number, limit: number) {
  return Report.find({ employee: employeeId })
    .populate('project', 'name code')
    .sort({ capturedAt: -1 })
    .skip(skip)
    .limit(limit);
}

export function countReportsByEmployee(employeeId: string) {
  return Report.countDocuments({ employee: employeeId });
}