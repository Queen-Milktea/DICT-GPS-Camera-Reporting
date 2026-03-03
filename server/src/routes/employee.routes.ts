import { Router } from 'express';
import { createReport, getEmployeeProjects, getMine, mineQuerySchema } from '../controllers/report.controller';
import { requireAuth } from '../middleware/requireAuth';
import { requireRole } from '../middleware/requireRole';
import { validate } from '../middleware/validate';
import { upload } from '../services/storage.service';

export const employeeRoutes = Router();

employeeRoutes.post('/reports', requireAuth, requireRole('EMPLOYEE'), upload.single('image'), createReport);
employeeRoutes.get('/reports/mine', requireAuth, requireRole('EMPLOYEE'), validate(mineQuerySchema), getMine);
employeeRoutes.get('/employee/projects', requireAuth, requireRole('EMPLOYEE'), getEmployeeProjects);