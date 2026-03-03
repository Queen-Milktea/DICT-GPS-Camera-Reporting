import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { createReport as createReportSvc, countReportsByEmployee, findReportsByEmployee } from '../services/report.service';
import { getPagination } from '../utils/pagination';
import { HttpError } from '../utils/httpError';
import { User } from '../models/User';
import { Project } from '../models/Project';

export const createReportBodySchema = z.object({
  projectId: z.string().min(1),
  eventType: z.string().min(1),
  description: z.string().optional().default(''),
  lat: z.coerce.number(),
  lng: z.coerce.number(),
  address: z.string().min(1),
  capturedAt: z.string().datetime(),
});

export const mineQuerySchema = z.object({
  query: z.object({ page: z.string().optional(), limit: z.string().optional() }),
});

export async function getEmployeeProjects(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await User.findById(req.user?.id).populate('assignedProjects', 'name code description isActive');
    if (!user) throw new HttpError(401, 'Unauthorized', 'UNAUTHORIZED');

    const projects = (user.assignedProjects || []).filter((p: any) => p?.isActive !== false);
    res.json({ items: projects });
  } catch (err) {
    next(err);
  }
}

export async function createReport(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user?.id) throw new HttpError(401, 'Unauthorized', 'UNAUTHORIZED');
    if (!req.file) throw new HttpError(400, 'Image file is required', 'IMAGE_REQUIRED');

    const parsed = createReportBodySchema.parse(req.body);
    const user = await User.findById(req.user.id).select('assignedProjects');
    if (!user) throw new HttpError(401, 'Unauthorized', 'UNAUTHORIZED');

    const assigned = (user.assignedProjects || []).map((id: any) => String(id));
    if (!assigned.includes(parsed.projectId)) {
      throw new HttpError(400, 'Selected project is not assigned to employee', 'PROJECT_NOT_ASSIGNED');
    }

    const project = await Project.findById(parsed.projectId).select('_id');
    if (!project) {
      throw new HttpError(404, 'Project not found', 'PROJECT_NOT_FOUND');
    }

    const imageUrl = `/uploads/reports/${req.file.filename}`;

    const report = await createReportSvc({
      employee: req.user.id,
      project: parsed.projectId,
      eventType: parsed.eventType,
      description: parsed.description,
      imageUrl,
      lat: parsed.lat,
      lng: parsed.lng,
      address: parsed.address,
      capturedAt: new Date(parsed.capturedAt),
    });

    res.status(201).json({ report });
  } catch (err) {
    next(err);
  }
}

export async function getMine(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = getPagination(req.query as { page?: string; limit?: string });
    const employeeId = req.user?.id as string;

    const [items, total] = await Promise.all([
      findReportsByEmployee(employeeId, skip, limit),
      countReportsByEmployee(employeeId),
    ]);

    res.json({ page, limit, total, items });
  } catch (err) {
    next(err);
  }
}
