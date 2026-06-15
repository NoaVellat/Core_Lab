import { jest } from '@jest/globals';
import request from 'supertest';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'testsecret';

const mockQuiz = {
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  create: jest.fn(),
};
const mockAttempt = {
  findOne: jest.fn(),
  create: jest.fn(),
};
const emptyModel = {};

jest.unstable_mockModule('../src/models/Quiz.js', () => ({ default: mockQuiz }));
jest.unstable_mockModule('../src/models/QuizAttempt.js', () => ({ default: mockAttempt }));
jest.unstable_mockModule('../src/models/User.js', () => ({ default: emptyModel }));
jest.unstable_mockModule('../src/models/Course.js', () => ({ default: emptyModel }));
jest.unstable_mockModule('../src/models/Lesson.js', () => ({ default: emptyModel }));
jest.unstable_mockModule('../src/models/Notification.js', () => ({ default: emptyModel }));

let app;
beforeAll(async () => {
  ({ default: app } = await import('../src/app.js'));
});
afterEach(() => jest.clearAllMocks());

const adminToken = jwt.sign({ id: 'admin1', email: 'admin@test.com', role: 'admin' }, 'testsecret', { expiresIn: '1h' });
const studentToken = jwt.sign({ id: 'stu1', email: 'stu@test.com', role: 'student' }, 'testsecret', { expiresIn: '1h' });

const fakeQuizData = {
  _id: 'quiz1',
  title: 'Test Quiz',
  course: 'course1',
  passingScore: 70,
  questions: [
    { prompt: 'Q1?', options: ['A', 'B', 'C', 'D'], correctAnswers: [0] },
    { prompt: 'Q2?', options: ['A', 'B', 'C', 'D'], correctAnswers: [1] },
  ],
  toObject() { return { ...this }; },
};

describe('POST /api/quizzes', () => {
  it('returns 401 without token', async () => {
    const res = await request(app).post('/api/quizzes').send({});
    expect(res.status).toBe(401);
  });

  it('returns 403 for student', async () => {
    const res = await request(app)
      .post('/api/quizzes')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Q', courseId: 'c1', passingScore: 70, questions: [] });
    expect(res.status).toBe(403);
  });

  it('creates quiz as admin', async () => {
    mockQuiz.create.mockResolvedValue(fakeQuizData);
    const payload = {
      title: 'Test Quiz',
      courseId: 'course1',
      passingScore: 70,
      questions: [{ prompt: 'Q?', options: ['A', 'B'], correctAnswers: [0] }],
    };
    const res = await request(app)
      .post('/api/quizzes')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);
    expect(res.status).toBe(201);
    expect(mockQuiz.create).toHaveBeenCalled();
  });
});

describe('GET /api/quizzes/:id', () => {
  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/quizzes/quiz1');
    expect(res.status).toBe(401);
  });

  it('strips correctAnswers for student role', async () => {
    mockQuiz.findById.mockResolvedValue(fakeQuizData);
    const res = await request(app)
      .get('/api/quizzes/quiz1')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(200);
    res.body.questions.forEach((q) => {
      expect(q).not.toHaveProperty('correctAnswers');
    });
  });

  it('includes correctAnswers for admin role', async () => {
    mockQuiz.findById.mockResolvedValue(fakeQuizData);
    const res = await request(app)
      .get('/api/quizzes/quiz1')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    res.body.questions.forEach((q) => {
      expect(q).toHaveProperty('correctAnswers');
    });
  });

  it('returns 404 when quiz not found', async () => {
    mockQuiz.findById.mockResolvedValue(null);
    const res = await request(app)
      .get('/api/quizzes/notfound')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/quizzes/:id/attempt', () => {
  it('returns 401 without token', async () => {
    const res = await request(app).post('/api/quizzes/quiz1/attempt').send({ answers: [0, 1] });
    expect(res.status).toBe(401);
  });

  it('returns 403 for admin', async () => {
    const res = await request(app)
      .post('/api/quizzes/quiz1/attempt')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ answers: [0, 1] });
    expect(res.status).toBe(403);
  });

  it('computes score and passed correctly', async () => {
    mockQuiz.findById.mockResolvedValue(fakeQuizData);
    mockAttempt.create.mockImplementation(async (data) => data);
    // answers: [0, 1] → both correct (correctAnswers [0] and [1])
    const res = await request(app)
      .post('/api/quizzes/quiz1/attempt')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answers: [0, 1] });
    expect(res.status).toBe(200);
    expect(res.body.score).toBe(100);
    expect(res.body.passed).toBe(true);
  });

  it('marks as failed when score below passingScore', async () => {
    mockQuiz.findById.mockResolvedValue(fakeQuizData);
    mockAttempt.create.mockImplementation(async (data) => data);
    // answers: [1, 1] → Q1 wrong (correct is 0), Q2 correct → 50%
    const res = await request(app)
      .post('/api/quizzes/quiz1/attempt')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answers: [1, 1] });
    expect(res.status).toBe(200);
    expect(res.body.score).toBe(50);
    expect(res.body.passed).toBe(false);
  });
});
