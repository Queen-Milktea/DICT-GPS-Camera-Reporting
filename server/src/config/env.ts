import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  MONGODB_URI: z.string().default('mongodb://localhost:27017/dict_gps_camera_reporting'),
  JWT_SECRET: z.string().default('change-me-in-dev-only'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  ADMIN_WEB_ORIGIN: z.string().default('http://localhost:5173'),
  MOBILE_ORIGIN: z.string().default('*'),
  CORS_EXTRA_ORIGINS: z.string().default('http://localhost:8081,http://127.0.0.1:8081'),
  EMAIL_MODE: z.enum(['console', 'smtp']).default('console'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional(),
});

export const env = envSchema.parse(process.env);
