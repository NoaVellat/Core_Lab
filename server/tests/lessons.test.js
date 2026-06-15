import { jest } from '@jest/globals';
import request from 'supertest';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'testsecret';

const mockLesson = {
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
  create: jest.fn(),
};
const mockCourse = {
  findByIdAndUpdate: jest.fn(),
};
const emptyModel = {};

jest.unstable_mockModule('../src/models/Lesson.js', () => ({ default: mockLesson }));
jest.unstable_mockModule('../src/models/Course.js', () => ({ default: mockCourse }));
jest.unstable_mockModule('../src/models/User.js', () => ({ default: emptyModel }));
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
const otherStudentToken = jwt.sign({ id: 'stu2', email: 'other@test.com', role: 'student' }, 'testsecret', { expiresIn: '1h' });

const pastDate = new Date(Date.now() - 60_000).toISOString();
const futureDate = new Date(Date.now() + 3_600_000).toISOString();

describe('POST /api/lessons', () => {
  it('returns 401 without token', async () => {
    const res = await request(app).post('/api/lessons').send({});
    expect(res.status).toBe(401);
  });

  it('returns 403 for student', async () => {
    const res = await request(app)
      .post('/api/lessons')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'L1', htmlContent: '<p>hi</p>', courseId: 'c1', availableAt: pastDate });
    expect(res.status).toBe(403);
  });

  it('creates lesson as admin', async () => {
    const fakeLesson = { _id: 'les1', title: 'L1', htmlContent: '<p>hi</p>', course: 'c1', availableAt: pastDate };
    mockLesson.create.mockResolvedValue(fakeLesson);
    mockCourse.findByIdAndUpdate.mockResolvedValue({});
    const res = await request(app)
      .post('/api/lessons')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'L1', htmlContent: '<p>hi</p>', courseId: 'c1', availableAt: pastDate });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('L1');
    expect(mockLesson.create).toHaveBeenCalled();
    expect(mockCourse.findByIdAndUpdate).toHaveBeenCalled();
  });
});

describe('GET /api/lessons/:id', () => {
  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/lessons/les1');
    expect(res.status).toBe(401);
  });

  it('returns 404 when lesson not found', async () => {
    mockLesson.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue(null),
    });
    const res = await request(app)
      .get('/api/lessons/notfound')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(404);
  });

  it('returns 403 when student not enrolled', async () => {
    const fakeLesson = {
      _id: 'les1',
      title: 'L1',
      htmlContent: '<p>hi</p>',
      availableAt: pastDate,
      course: {
        title: 'Course 1',
        enrolledStudents: ['other_id'],
      },
    };
    mockLesson.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue(fakeLesson),
    });
    const res = await request(app)
      .get('/api/lessons/les1')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);
  });

  it('returns 403 when lesson not yet available', async () => {
    const fakeLesson = {
      _id: 'les1',
      title: 'L1',
      htmlContent: '<p>hi</p>',
      availableAt: futureDate,
      course: {
        title: 'Course 1',
        enrolledStudents: ['stu1'],
      },
    };
    mockLesson.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue(fakeLesson),
    });
    const res = await request(app)
      .get('/api/lessons/les1')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(403);
  });

  it('returns 200 for enrolled student with available lesson', async () => {
    const fakeLesson = {
      _id: 'les1',
      title: 'L1',
      htmlContent: '<p>hi</p>',
      availableAt: pastDate,
      course: {
        title: 'Course 1',
        enrolledStudents: ['stu1'],
      },
    };
    mockLesson.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue(fakeLesson),
    });
    const res = await request(app)
      .get('/api/lessons/les1')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('L1');
  });

  it('returns lesson without enrollment check for admin', async () => {
    const fakeLesson = {
      _id: 'les1',
      title: 'Admin Lesson',
      htmlContent: '<p>content</p>',
      availableAt: futureDate,
      course: { title: 'Course 1', enrolledStudents: [] },
    };
    mockLesson.findById.mockReturnValue({
      populate: jest.fn().mockResolvedValue(fakeLesson),
    });
    const res = await request(app)
      .get('/api/lessons/les1')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });
});
