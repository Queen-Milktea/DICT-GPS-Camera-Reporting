import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { User } from '../models/User';
import { Report } from '../models/Report';
import { Project } from '../models/Project';
import { hashPassword } from '../services/auth.service';
import { getPagination } from '../utils/pagination';
import { HttpError } from '../utils/httpError';

export const createEmployeeSchema = z.object({
  body: z.object({
    employeeNo: z.string().min(1),
    fullName: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(8).optional(),
    assignedProjectIds: z.array(z.string()).optional().default([]),
  }),
});

export const assignEmployeeProjectsSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({ projectIds: z.array(z.string()).default([]) }),
});

export const employeesQuerySchema = z.object({
  query: z.object({ q: z.string().optional(), page: z.string().optional(), limit: z.string().optional() }),
});

export const reportsQuerySchema = z.object({
  query: z.object({
    eventType: z.string().optional(),
    projectId: z.string().optional(),
    dateFrom: z.string().optional(),
    dateTo: z.string().optional(),
    employeeQ: z.string().optional(),
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
});

export const reportIdSchema = z.object({ params: z.object({ id: z.string().min(1) }) });

export const createProjectSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    code: z.string().optional(),
    description: z.string().optional().default(''),
    isActive: z.boolean().optional().default(true),
  }),
});

export const updateProjectSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    name: z.string().min(1),
    code: z.string().optional(),
    description: z.string().optional().default(''),
    isActive: z.boolean().optional().default(true),
  }),
});

export const projectIdSchema = z.object({ params: z.object({ id: z.string().min(1) }) });

function randomTempPassword() {
  return crypto.randomBytes(9).toString('base64').replace(/[^a-zA-Z0-9]/g, 'A').slice(0, 12);
}

async function ensureProjectIdsExist(projectIds: string[]) {
  if (!projectIds.length) return;
  const count = await Project.countDocuments({ _id: { $in: projectIds } });
  if (count !== projectIds.length) {
    throw new HttpError(400, 'One or more projectIds are invalid', 'INVALID_PROJECT_IDS');
  }
}

export async function createEmployee(req: Request, res: Response, next: NextFunction) {
  try {
    const { employeeNo, fullName, email, password, assignedProjectIds } = req.body;
    const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { employeeNo }] });
    if (existing) throw new HttpError(409, 'Employee with this email or employeeNo already exists', 'EMPLOYEE_EXISTS');

    await ensureProjectIdsExist(assignedProjectIds || []);

    const plainPassword = password || randomTempPassword();
    const passwordHash = await hashPassword(plainPassword);

    const user = await User.create({
      role: 'EMPLOYEE',
      employeeNo,
      fullName,
      email: email.toLowerCase(),
      passwordHash,
      assignedProjects: assignedProjectIds || [],
    });

    const populated = await User.findById(user._id).populate('assignedProjects', 'name code');
    res.status(201).json({
      employee: {
        id: user._id,
        employeeNo: user.employeeNo,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        assignedProjects: (populated as any)?.assignedProjects || [],
      },
      tempPassword: password ? null : plainPassword,
    });
  } catch (err) {
    next(err);
  }
}

export async function assignEmployeeProjects(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { projectIds } = req.body;
    await ensureProjectIdsExist(projectIds || []);

    const employee = await User.findOneAndUpdate(
      { _id: id, role: 'EMPLOYEE' },
      { assignedProjects: projectIds || [] },
      { new: true }
    ).populate('assignedProjects', 'name code');

    if (!employee) throw new HttpError(404, 'Employee not found', 'EMPLOYEE_NOT_FOUND');
    res.json({ employee });
  } catch (err) {
    next(err);
  }
}

export async function listEmployees(req: Request, res: Response, next: NextFunction) {
  try {
    const { q } = req.query as { q?: string };
    const { page, limit, skip } = getPagination(req.query as { page?: string; limit?: string });
    const filter: any = { role: 'EMPLOYEE' };

    if (q) {
      filter.$or = [
        { fullName: { $regex: q, $options: 'i' } },
        { employeeNo: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      User.find(filter)
        .populate('assignedProjects', 'name code')
        .select('employeeNo fullName email role assignedProjects createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.json({ page, limit, total, items });
  } catch (err) {
    next(err);
  }
}

export async function listAdminReports(req: Request, res: Response, next: NextFunction) {
  try {
    const { eventType, dateFrom, dateTo, employeeQ, projectId } = req.query as any;
    const { page, limit, skip } = getPagination(req.query as { page?: string; limit?: string });
    const filter: any = {};

    if (eventType) filter.eventType = eventType;
    if (projectId) filter.project = projectId;
    if (dateFrom || dateTo) {
      filter.capturedAt = {};
      if (dateFrom) filter.capturedAt.$gte = new Date(dateFrom);
      if (dateTo) filter.capturedAt.$lte = new Date(dateTo);
    }

    if (employeeQ) {
      const employees = await User.find({
        role: 'EMPLOYEE',
        $or: [
          { fullName: { $regex: employeeQ, $options: 'i' } },
          { employeeNo: { $regex: employeeQ, $options: 'i' } },
          { email: { $regex: employeeQ, $options: 'i' } },
        ],
      }).select('_id');
      filter.employee = { $in: employees.map((e) => e._id) };
    }

    const [items, total] = await Promise.all([
      Report.find(filter)
        .populate('employee', 'fullName employeeNo email')
        .populate('project', 'name code')
        .sort({ capturedAt: -1 })
        .skip(skip)
        .limit(limit),
      Report.countDocuments(filter),
    ]);

    res.json({ page, limit, total, items });
  } catch (err) {
    next(err);
  }
}

export async function getAdminReportDetail(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await Report.findById(req.params.id)
      .populate('employee', 'fullName employeeNo email role createdAt')
      .populate('project', 'name code description');
    if (!report) throw new HttpError(404, 'Report not found', 'REPORT_NOT_FOUND');
    res.json({ report });
  } catch (err) {
    next(err);
  }
}

export async function createProject(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, code, description, isActive } = req.body;
    const exists = await Project.findOne({ $or: [{ name }, ...(code ? [{ code }] : [])] });
    if (exists) throw new HttpError(409, 'Project with same name/code already exists', 'PROJECT_EXISTS');

    const project = await Project.create({ name, code: code || undefined, description, isActive });
    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
}

export async function listProjects(_req: Request, res: Response, next: NextFunction) {
  try {
    const items = await Project.find().sort({ createdAt: -1 });
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export async function updateProject(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { name, code, description, isActive } = req.body;

    const project = await Project.findByIdAndUpdate(id, { name, code: code || undefined, description, isActive }, { new: true });
    if (!project) throw new HttpError(404, 'Project not found', 'PROJECT_NOT_FOUND');

    res.json({ project });
  } catch (err) {
    next(err);
  }
}

export async function deleteProject(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const linkedCount = await Report.countDocuments({ project: id });
    if (linkedCount > 0) {
      throw new HttpError(400, 'Cannot delete project already used in reports', 'PROJECT_IN_USE');
    }

    await User.updateMany({}, { $pull: { assignedProjects: id } });
    const deleted = await Project.findByIdAndDelete(id);
    if (!deleted) throw new HttpError(404, 'Project not found', 'PROJECT_NOT_FOUND');

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}