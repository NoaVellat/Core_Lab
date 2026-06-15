import { jest } from '@jest/globals';
import request from 'supertest';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'testsecret';

const mockBcrypt = { hash: jest.fn(), compare: jest.fn() };
const mockUser = {
  findOne: jest.fn(),
  find: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
};
const emptyModel = {};

jest.unstable_mockModule('bcrypt', () => ({ default: mockBcrypt }));
jest.unstable_mockModule('../src/models/User.js', () => ({ default: mockUser }));
jest.unstable_mockModule('../src/models/Course.js', () => ({ default: emptyModel }));
jest.unstable_mockModule('../src/models/Lesson.js', () => ({ default: emptyModel }));
jest.unstable_mockModule('../src/models/Quiz.js', () => ({ default: emptyModel }));
jest.unstable_mockModule('../src/models/QuizAttempt.js', () => ({ default: emptyModel }));
jest.unstable_mockModule('../src/models/Notification.js', () => ({ default: emptyModel }));

let app;
beforeAll(async () => {
  ({ default: app } = await import('../src/app.js'));
});
afterEach(() => jest.clearAllMocks());

const adminToken = jwt.sign({ id: 'admin1', email: 'admin@test.com', role: 'admin' }, 'testsecret', { expiresIn: '1h' });
const studentToken = jwt.sign({ id: 'stu1', email: 'stu@test.com', role: 'student' }, 'testsecret', { expiresIn: '1h' });

describe('GET /api/users', () => {
  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/users');
    expect(res.status).toBe(401);
  });

  it('returns 403 for student role', async () => {
    const res = await request(app).get('/api/users').set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);
  });

  it('returns 200 with user list for admin', async () => {
    const fakeUsers = [
      { _id: '1', email: 'a@b.com', role: 'student', createdAt: new Date(), isFirstLogin: false },
    ];
    mockUser.find.mockReturnValue({
      select: jest.fn().mockReturnValue({
        sort: jest.fn().mockResolvedValue(fakeUsers),
      }),
    });
    const res = await request(app).get('/api/users').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0].email).toBe('a@b.com');
  });
});

describe('DELETE /api/users/:id', () => {
  it('returns 401 without token', async () => {
    const res = await request(app).delete('/api/users/abc123');
    expect(res.status).toBe(401);
  });

  it('returns 403 for student', async () => {
    const res = await request(app).delete('/api/users/abc123').set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);
  });

  it('returns 404 when user not found', async () => {
    mockUser.findById.mockResolvedValue(null);
    const res = await request(app).delete('/api/users/abc123').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });

  it('returns 200 when user deleted', async () => {
    const fakeUser = { _id: 'abc123', email: 'a@b.com', deleteOne: jest.fn().mockResolvedValue({}) };
    mockUser.findById.mockResolvedValue(fakeUser);
    const res = await request(app).delete('/api/users/abc123').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(fakeUser.deleteOne).toHaveBeenCalled();
  });
});

describe('POST /api/users/import', () => {
  it('returns 400 without file', async () => {
    const res = await request(app).post('/api/users/import').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(400);
  });

  it('creates users from valid CSV', async () => {
    mockUser.findOne.mockResolvedValue(null);
    mockBcrypt.hash.mockResolvedValue('hashed');
    mockUser.create.mockResolvedValue({ _id: 'new1' });

    const csv = 'email,role\nnewuser@test.com,student\n';
    const res = await request(app)
      .post('/api/users/import')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('csv', Buffer.from(csv), { filename: 'users.csv', contentType: 'text/csv' });
    expect(res.status).toBe(201);
    expect(res.body.created).toBe(1);
    expect(res.body.skipped).toBe(0);
    expect(res.body.users[0].email).toBe('newuser@test.com');
    expect(res.body.users[0]).toHaveProperty('tempPassword');
    // Verify bcrypt cost factor
    expect(mockBcrypt.hash).toHaveBeenCalledWith(expect.any(String), 10);
  });

  it('skips duplicate emails', async () => {
    mockUser.findOne.mockResolvedValue({ _id: 'existing' });
    const csv = 'email,role\nexisting@test.com,student\n';
    const res = await request(app)
      .post('/api/users/import')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('csv', Buffer.from(csv), { filename: 'users.csv', contentType: 'text/csv' });
    expect(res.status).toBe(201);
    expect(res.body.created).toBe(0);
    expect(res.body.skipped).toBe(1);
  });
});
