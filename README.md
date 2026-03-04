# DICT GPS Camera Reporting
jm pogi
Monorepo structure:
- `server/` Node.js + Express + MongoDB API
- `mobile/` Expo React Native app (employee + admin mobile)
- `admin-web/` Vite React admin dashboard

## PowerShell-First Setup

### 1) Server
```powershell
cd C:\DICT-Proposal2\server
npm.cmd install
Copy-Item .env.example .env -Force
npm.cmd run dev
```

Seed demo accounts + project in another terminal:
```powershell
cd C:\DICT-Proposal2\server
npm.cmd run seed:admin
npm.cmd run seed:employee
```

### 2) Admin Web
```powershell
cd C:\DICT-Proposal2\admin-web
npm.cmd install
Copy-Item .env.example .env -Force
npm.cmd run dev
```

### 3) Mobile
```powershell
cd C:\DICT-Proposal2\mobile
npm.cmd install
Copy-Item .env.example .env -Force
npm.cmd run start
```

If you need cache clear:
```powershell
cd C:\DICT-Proposal2\mobile
npx.cmd expo start -c
```

## Demo Credentials
- Admin: `admin@dict.local` / `Admin123!`
- Employee: `employee@dict.local` / `Employee123!`

## Stability Notes (Phase 2)
- Single active Expo Router root is `mobile/src/app`.
- Legacy duplicate server route/controller files were removed.
- Uploads are stored in `server/uploads/reports` and served via `/uploads/...`.
- Duplicate Mongoose index declarations were removed.

## Auth And Roles
- Roles: `ADMIN`, `EMPLOYEE`
- `POST /auth/login` supports both roles.
- Role-protected routes return:
  - `401` for missing/invalid token
  - `403` for role mismatch

## Email Verification (Testing First)
- `EMAIL_MODE=console` (default in `.env.example`) logs verification code on server and returns `devVerificationCode`.
- Employee sign-up verification endpoints:
  - `POST /auth/register-employee`
  - `POST /auth/verify-employee-email`
  - `POST /auth/resend-employee-verification`
- For real delivery, set:
  - `EMAIL_MODE=smtp`
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`

## CORS Configuration
Set in `server/.env`:
- `ADMIN_WEB_ORIGIN=http://localhost:5173`
- `MOBILE_ORIGIN=*` (dev-friendly)
- `CORS_EXTRA_ORIGINS=http://localhost:8081,http://127.0.0.1:8081`

This allows admin web and Expo web preflight for `Authorization` + `Content-Type`.

## Key Endpoints
- Employee
  - `GET /employee/projects`
  - `POST /reports` (requires `projectId`)
  - `GET /reports/mine`
- Admin
  - `POST /admin/projects`
  - `GET /admin/projects`
  - `PUT /admin/projects/:id`
  - `DELETE /admin/projects/:id`
  - `POST /admin/employees`
  - `GET /admin/employees`
  - `PUT /admin/employees/:id/projects`
  - `GET /admin/reports`
  - `GET /admin/reports/:id`

## Regression Test Commands
Server integration and health tests:
```powershell
cd C:\DICT-Proposal2\server
npm.cmd test
```

Type checks:
```powershell
cd C:\DICT-Proposal2\mobile
npx.cmd tsc --noEmit

cd C:\DICT-Proposal2\server
npm.cmd run build

cd C:\DICT-Proposal2\admin-web
npm.cmd run build
```

## Manual Verification Checklist
1. Employee login -> forced project selection -> camera access.
2. Camera screen shows live stamp panel before capture:
   - latitude/longitude
   - street/barangay-priority address
   - date/time
   - employee name
   - map preview/fallback
3. Capture -> Preview -> Submit -> appears in My Reports and admin views.
4. Admin mobile login -> admin pages work; employee pages blocked.
5. Logout returns to login and protected pages are blocked.

## Troubleshooting
- If `npm` is blocked by PowerShell execution policy, use `npm.cmd`.
- If Expo cannot connect to Metro:
  - keep phone and PC on same Wi-Fi
  - disable VPN
  - allow Node/Expo in Windows Firewall
  - retry with tunnel: `npx.cmd expo start --tunnel -c`
- If mobile cannot reach API, set `EXPO_PUBLIC_API_BASE_URL` to LAN IP (example: `http://192.168.0.215:4000`).
- If camera/location/media permissions are denied, open app settings and re-enable.
- If static maps key is missing, stamp shows `Map preview unavailable` and upload still works.

## Optional Docker
Run MongoDB + server locally via docker-compose:
```powershell
cd C:\DICT-Proposal2
docker compose up -d
```

## Production Upgrade Ideas
- S3/Cloudinary file storage
- Refresh token rotation + revocation
- Rate limiting + audit logs
- Socket.IO live updates
