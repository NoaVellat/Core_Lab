import { jest } from '@jest/globals';
import request from 'supertest';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'testsecret';
process.env.JWT_EXPIRES_IN = '1h';

const mockBcrypt = { compare: jest.fn(), hash: jest.fn() };
const mockUser = {
  findOne: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  find: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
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

describe('POST /api/auth/login', () => {
  it('returns 400 when body is missing fields', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'bad' });
    expect(res.status).toBe(400);
  });

  it('returns 401 when user not found', async () => {
    mockUser.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(null) });
    const res = await request(app).post('/api/auth/login').send({ email: 'a@b.com', password: 'pass' });
    expect(res.status).toBe(401);
  });

  it('returns 401 when password does not match', async () => {
    const fakeUser = { _id: '1', email: 'a@b.com', role: 'student', isFirstLogin: false, password: 'hash' };
    mockUser.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(fakeUser) });
    mockBcrypt.compare.mockResolvedValue(false);
    const res = await request(app).post('/api/auth/login').send({ email: 'a@b.com', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('returns 200 with token when credentials are valid', async () => {
    const fakeUser = { _id: '507f1f77bcf86cd799439011', email: 'a@b.com', role: 'student', isFirstLogin: false, password: 'hash' };
    mockUser.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(fakeUser) });
    mockBcrypt.compare.mockResolvedValue(true);
    const res = await request(app).post('/api/auth/login').send({ email: 'a@b.com', password: 'correct' });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('a@b.com');
    expect(res.body.mustChangePassword).toBe(false);
  });

  it('sets mustChangePassword=true when isFirstLogin', async () => {
    const fakeUser = { _id: '507f1f77bcf86cd799439011', email: 'new@b.com', role: 'student', isFirstLogin: true, password: 'hash' };
    mockUser.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(fakeUser) });
    mockBcrypt.compare.mockResolvedValue(true);
    const res = await request(app).post('/api/auth/login').send({ email: 'new@b.com', password: 'pwd' });
    expect(res.status).toBe(200);
    expect(res.body.mustChangePassword).toBe(true);
  });
});

describe('POST /api/auth/set-password', () => {
  const validToken = jwt.sign({ id: 'uid1', email: 'a@b.com', role: 'student' }, 'testsecret', { expiresIn: '1h' });

  it('returns 401 without token', async () => {
    const res = await request(app).post('/api/auth/set-password').send({ password: 'newpass123' });
    expect(res.status).toBe(401);
  });

  it('returns 400 when password too short', async () => {
    const res = await request(app)
      .post('/api/auth/set-password')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ password: 'short' });
    expect(res.status).toBe(400);
  });

  it('returns 200 when valid', async () => {
    mockBcrypt.hash.mockResolvedValue('newhash');
    mockUser.findByIdAndUpdate.mockResolvedValue({});
    const res = await request(app)
      .post('/api/auth/set-password')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ password: 'newpassword123' });
    expect(res.status).toBe(200);
    expect(mockBcrypt.hash).toHaveBeenCalledWith('newpassword123', 10);
  });
});
