import { Router } from 'express';
import {
  assignEmployeeProjects,
  assignEmployeeProjectsSchema,
  createEmployee,
  createEmployeeSchema,
  createProject,
  createProjectSchema,
  employeesQuerySchema,
  getAdminReportDetail,
  listAdminReports,
  listEmployees,
  listProjects,
  projectIdSchema,
  reportIdSchema,
  reportsQuerySchema,
  updateProject,
  updateProjectSchema,
  deleteProject,
} from '../controllers/employee.controller';
import { requireAuth } from '../middleware/requireAuth';
import { requireRole } from '../middleware/requireRole';
import { validate } from '../middleware/validate';

export const adminRoutes = Router();
adminRoutes.use(requireAuth, requireRole('ADMIN'));

adminRoutes.post('/employees', validate(createEmployeeSchema), createEmployee);
adminRoutes.get('/employees', validate(employeesQuerySchema), listEmployees);
adminRoutes.put('/employees/:id/projects', validate(assignEmployeeProjectsSchema), assignEmployeeProjects);

adminRoutes.get('/reports', validate(reportsQuerySchema), listAdminReports);
adminRoutes.get('/reports/:id', validate(reportIdSchema), getAdminReportDetail);

adminRoutes.post('/projects', validate(createProjectSchema), createProject);
adminRoutes.get('/projects', listProjects);
adminRoutes.put('/projects/:id', validate(updateProjectSchema), updateProject);
adminRoutes.delete('/projects/:id', validate(projectIdSchema), deleteProject);