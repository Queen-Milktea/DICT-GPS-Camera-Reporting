import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from './app';
import { User } from './models/User';
import { Project } from './models/Project';
import { Report } from './models/Report';
import { hashPassword } from './services/auth.service';

let mongo: MongoMemoryServer;

async function login(email: string, password: string) {
  const res = await request(app).post('/auth/login').send({ email, password });
  return res.body.token as string;
}

describe('integration', () => {
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
  });

  afterEach(async () => {
    await Promise.all([User.deleteMany({}), Project.deleteMany({}), Report.deleteMany({})]);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  it('POST /auth/login success and failure', async () => {
    await User.create({
      role: 'EMPLOYEE',
      employeeNo: 'EMP-1001',
      fullName: 'Employee One',
      email: 'employee1@dict.local',
      passwordHash: await hashPassword('Employee123!'),
      isEmailVerified: false,
      assignedProjects: [],
    });
    await User.create({
      role: 'ADMIN',
      fullName: 'Admin One',
      email: 'admin1@dict.local',
      passwordHash: await hashPassword('Admin123!'),
      assignedProjects: [],
    });

    const employeeLogin = await request(app).post('/auth/login').send({ email: 'employee1@dict.local', password: 'Employee123!' });
    expect(employeeLogin.status).toBe(200);
    expect(employeeLogin.body.role).toBe('EMPLOYEE');

    const adminLogin = await request(app).post('/auth/login').send({ email: 'admin1@dict.local', password: 'Admin123!' });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.role).toBe('ADMIN');

    const bad = await request(app).post('/auth/login').send({ email: 'admin1@dict.local', password: 'WrongPassword' });
    expect(bad.status).toBe(401);
    expect(bad.body.code).toBe('INVALID_CREDENTIALS');
  });

  it('RBAC enforcement: employee cannot hit admin routes; admin cannot upload employee report', async () => {
    const employee = await User.create({
      role: 'EMPLOYEE',
      employeeNo: 'EMP-1002',
      fullName: 'Employee Two',
      email: 'employee2@dict.local',
      passwordHash: await hashPassword('Employee123!'),
      isEmailVerified: false,
      assignedProjects: [],
    });
    await User.create({
      role: 'ADMIN',
      fullName: 'Admin Two',
      email: 'admin2@dict.local',
      passwordHash: await hashPassword('Admin123!'),
      assignedProjects: [],
    });

    const employeeToken = await login('employee2@dict.local', 'Employee123!');
    const adminToken = await login('admin2@dict.local', 'Admin123!');

    const employeeToAdmin = await request(app).get('/admin/employees').set('Authorization', `Bearer ${employeeToken}`);
    expect(employeeToAdmin.status).toBe(403);
    expect(employeeToAdmin.body.code).toBe('FORBIDDEN');

    const adminToEmployee = await request(app)
      .post('/reports')
      .set('Authorization', `Bearer ${adminToken}`)
      .field('projectId', new mongoose.Types.ObjectId().toString())
      .field('eventType', 'Flood')
      .field('lat', '14.6')
      .field('lng', '121')
      .field('address', 'Test Address')
      .field('capturedAt', new Date().toISOString());
    expect(adminToEmployee.status).toBe(403);
    expect(adminToEmployee.body.code).toBe('FORBIDDEN');

    const noToken = await request(app).get('/reports/mine');
    expect(noToken.status).toBe(401);
    expect(noToken.body.code).toBe('UNAUTHORIZED');
    expect(String(employee._id).length).toBeGreaterThan(0);
  });

  it('POST /reports requires project assignment and binds employee from JWT', async () => {
    const project = await Project.create({ name: 'Project A', code: 'PRJ-A', isActive: true });
    const employee = await User.create({
      role: 'EMPLOYEE',
      employeeNo: 'EMP-1003',
      fullName: 'Employee Three',
      email: 'employee3@dict.local',
      passwordHash: await hashPassword('Employee123!'),
      assignedProjects: [project._id],
      isEmailVerified: false,
    });

    const anotherEmployee = await User.create({
      role: 'EMPLOYEE',
      employeeNo: 'EMP-1004',
      fullName: 'Employee Four',
      email: 'employee4@dict.local',
      passwordHash: await hashPassword('Employee123!'),
      assignedProjects: [],
      isEmailVerified: false,
    });

    const token = await login('employee3@dict.local', 'Employee123!');
    const capturedAt = new Date().toISOString();

    const res = await request(app)
      .post('/reports')
      .set('Authorization', `Bearer ${token}`)
      .field('projectId', String(project._id))
      .field('employee', String(anotherEmployee._id))
      .field('eventType', 'Road Issue')
      .field('description', 'Road damaged')
      .field('lat', '14.6001')
      .field('lng', '120.9991')
      .field('address', 'Sample Street, Barangay 1')
      .field('capturedAt', capturedAt)
      .attach('image', Buffer.from('fake-image-bytes'), { filename: 'report.jpg', contentType: 'image/jpeg' });

    expect(res.status).toBe(201);
    expect(res.body.report.employee.toString()).toBe(String(employee._id));

    const badProject = await request(app)
      .post('/reports')
      .set('Authorization', `Bearer ${token}`)
      .field('projectId', new mongoose.Types.ObjectId().toString())
      .field('eventType', 'Flood')
      .field('lat', '14.6')
      .field('lng', '121.1')
      .field('address', 'Unknown')
      .field('capturedAt', capturedAt)
      .attach('image', Buffer.from('fake-image-bytes'), { filename: 'report.jpg', contentType: 'image/jpeg' });

    expect(badProject.status).toBe(400);
    expect(badProject.body.code).toBe('PROJECT_NOT_ASSIGNED');
  });

  it('GET /reports/mine only returns own reports', async () => {
    const project = await Project.create({ name: 'Project B', code: 'PRJ-B', isActive: true });
    const employee1 = await User.create({
      role: 'EMPLOYEE',
      employeeNo: 'EMP-1005',
      fullName: 'Employee Five',
      email: 'employee5@dict.local',
      passwordHash: await hashPassword('Employee123!'),
      assignedProjects: [project._id],
    });
    const employee2 = await User.create({
      role: 'EMPLOYEE',
      employeeNo: 'EMP-1006',
      fullName: 'Employee Six',
      email: 'employee6@dict.local',
      passwordHash: await hashPassword('Employee123!'),
      assignedProjects: [project._id],
    });

    await Report.create({
      employee: employee1._id,
      project: project._id,
      eventType: 'Flood',
      description: '',
      imageUrl: '/uploads/reports/1.jpg',
      lat: 14.6,
      lng: 121.0,
      address: 'Address 1',
      capturedAt: new Date(),
    });
    await Report.create({
      employee: employee2._id,
      project: project._id,
      eventType: 'Accident',
      description: '',
      imageUrl: '/uploads/reports/2.jpg',
      lat: 14.7,
      lng: 121.1,
      address: 'Address 2',
      capturedAt: new Date(),
    });

    const token = await login('employee5@dict.local', 'Employee123!');
    const mine = await request(app).get('/reports/mine').set('Authorization', `Bearer ${token}`);
    expect(mine.status).toBe(200);
    expect(mine.body.items).toHaveLength(1);
    expect(mine.body.items[0].employee.toString()).toBe(String(employee1._id));
  });

  it('GET /admin/reports and detail include populated employee and project', async () => {
    const admin = await User.create({
      role: 'ADMIN',
      fullName: 'Admin Three',
      email: 'admin3@dict.local',
      passwordHash: await hashPassword('Admin123!'),
    });
    const employee = await User.create({
      role: 'EMPLOYEE',
      employeeNo: 'EMP-1007',
      fullName: 'Employee Seven',
      email: 'employee7@dict.local',
      passwordHash: await hashPassword('Employee123!'),
      assignedProjects: [],
    });
    const project = await Project.create({ name: 'Project C', code: 'PRJ-C', isActive: true });
    const report = await Report.create({
      employee: employee._id,
      project: project._id,
      eventType: 'Infrastructure Damage',
      description: 'Pole down',
      imageUrl: '/uploads/reports/3.jpg',
      lat: 14.3,
      lng: 121.3,
      address: 'Address 3',
      capturedAt: new Date(),
    });

    expect(String(admin._id).length).toBeGreaterThan(0);
    const token = await login('admin3@dict.local', 'Admin123!');
    const list = await request(app).get('/admin/reports').set('Authorization', `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body.items[0].employee.fullName).toBe('Employee Seven');
    expect(list.body.items[0].project.name).toBe('Project C');

    const detail = await request(app).get(`/admin/reports/${report._id}`).set('Authorization', `Bearer ${token}`);
    expect(detail.status).toBe(200);
    expect(detail.body.report.employee.email).toBe('employee7@dict.local');
    expect(detail.body.report.project.code).toBe('PRJ-C');
  });

  it('employee creation enforces unique email/employeeNo and invalid project assignment validation', async () => {
    const admin = await User.create({
      role: 'ADMIN',
      fullName: 'Admin Four',
      email: 'admin4@dict.local',
      passwordHash: await hashPassword('Admin123!'),
    });
    expect(String(admin._id).length).toBeGreaterThan(0);
    const token = await login('admin4@dict.local', 'Admin123!');

    const created = await request(app)
      .post('/admin/employees')
      .set('Authorization', `Bearer ${token}`)
      .send({
        employeeNo: 'EMP-2001',
        fullName: 'Employee Alpha',
        email: 'alpha@dict.local',
        password: 'Employee123!',
      });
    expect(created.status).toBe(201);

    const duplicate = await request(app)
      .post('/admin/employees')
      .set('Authorization', `Bearer ${token}`)
      .send({
        employeeNo: 'EMP-2001',
        fullName: 'Employee Beta',
        email: 'alpha@dict.local',
        password: 'Employee123!',
      });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.code).toBe('EMPLOYEE_EXISTS');

    const invalidAssign = await request(app)
      .post('/admin/employees')
      .set('Authorization', `Bearer ${token}`)
      .send({
        employeeNo: 'EMP-2002',
        fullName: 'Employee Gamma',
        email: 'gamma@dict.local',
        password: 'Employee123!',
        assignedProjectIds: [new mongoose.Types.ObjectId().toString()],
      });
    expect(invalidAssign.status).toBe(400);
    expect(invalidAssign.body.code).toBe('INVALID_PROJECT_IDS');
  });

  it('CORS preflight includes required headers and methods for admin origin', async () => {
    const preflight = await request(app)
      .options('/auth/login')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type,authorization');

    expect(preflight.status).toBe(204);
    expect(preflight.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(preflight.headers['access-control-allow-methods']).toContain('POST');
    expect(preflight.headers['access-control-allow-headers']).toContain('Authorization');
  });
});

