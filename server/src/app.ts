import path from 'path';
import express from 'express';
import cors, { CorsOptions } from 'cors';
import { env } from './config/env';
import { authRoutes } from './routes/auth.routes';
import { employeeRoutes } from './routes/employee.routes';
import { adminRoutes } from './routes/admin.routes';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './utils/httpError';

export const app = express();

app.use(express.json());

const allowedOrigins = new Set(
  [env.ADMIN_WEB_ORIGIN, env.MOBILE_ORIGIN, ...env.CORS_EXTRA_ORIGINS.split(',').map((x) => x.trim())].filter(Boolean)
);

const corsOptions: CorsOptions = {
  origin: (origin, cb) => {
    if (!origin) {
      cb(null, true);
      return;
    }
    if (allowedOrigins.has('*') || allowedOrigins.has(origin)) {
      cb(null, true);
      return;
    }
    cb(new Error(`Origin not allowed by CORS: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type'],
  credentials: true,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/auth', authRoutes);
app.use(employeeRoutes);
app.use('/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);
