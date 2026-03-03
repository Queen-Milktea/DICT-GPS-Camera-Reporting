import { Router } from 'express';
import {
  login,
  loginSchema,
  me,
  registerEmployee,
  registerEmployeeSchema,
  resendEmployeeVerification,
  resendEmployeeVerificationSchema,
  verifyEmployeeEmail,
  verifyEmployeeEmailSchema,
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/requireAuth';
import { validate } from '../middleware/validate';

export const authRoutes = Router();
authRoutes.post('/login', validate(loginSchema), login);
authRoutes.post('/register-employee', validate(registerEmployeeSchema), registerEmployee);
authRoutes.post('/verify-employee-email', validate(verifyEmployeeEmailSchema), verifyEmployeeEmail);
authRoutes.post('/resend-employee-verification', validate(resendEmployeeVerificationSchema), resendEmployeeVerification);
authRoutes.get('/me', requireAuth, me);
