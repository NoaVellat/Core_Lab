import { parse } from 'csv-parse/sync';
import Quiz from '../models/Quiz.js';
import QuizAttempt from '../models/QuizAttempt.js';

export async function createQuiz(req, res) {
  let data;

  if (req.file) {
    const mime = req.file.mimetype;
    const content = req.file.buffer.toString('utf-8');
    if (mime === 'application/json' || req.file.originalname.endsWith('.json')) {
      try { data = JSON.parse(content); } catch { return res.status(400).json({ message: 'JSON invalide' }); }
    } else {
      try {
        const records = parse(content, { columns: true, skip_empty_lines: true, trim: true });
        const questions = records.map((r) => ({
          prompt: r.prompt,
          options: [r.option0, r.option1, r.option2, r.option3].filter(Boolean),
          correctAnswers: r.correctAnswers.split(',').map(Number),
        }));
        data = { title: req.body.title, courseId: req.body.courseId, passingScore: Number(req.body.passingScore), questions };
      } catch { return res.status(400).json({ message: 'CSV invalide' }); }
    }
  } else {
    data = req.body;
  }

  const quiz = await Quiz.create({
    title: data.title,
    course: data.courseId,
    lesson: data.lessonId,
    questions: data.questions,
    passingScore: data.passingScore,
  });
  return res.status(201).json(quiz);
}

export async function getQuiz(req, res) {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ message: 'QCM non trouvé' });

  if (req.user.role === 'student') {
    const safe = quiz.toObject();
    safe.questions = safe.questions.map(({ correctAnswers: _c, ...q }) => q);
    return res.json(safe);
  }
  return res.json(quiz);
}

export async function updateQuiz(req, res) {
  const quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!quiz) return res.status(404).json({ message: 'QCM non trouvé' });
  return res.json(quiz);
}

export async function submitAttempt(req, res) {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ message: 'QCM non trouvé' });

  const { answers } = req.body;
  if (!Array.isArray(answers)) {
    return res.status(400).json({ message: 'answers doit être un tableau' });
  }

  let correct = 0;
  quiz.questions.forEach((q, i) => {
    if (q.correctAnswers.includes(answers[i])) correct++;
  });

  const score = Math.round((correct / quiz.questions.length) * 100);
  const passed = score >= quiz.passingScore;

  const attempt = await QuizAttempt.create({
    student: req.user.id,
    quiz: quiz._id,
    answers,
    score,
    passed,
  });

  const review = quiz.questions.map((q, i) => ({
    prompt: q.prompt,
    options: q.options,
    correctAnswers: q.correctAnswers,
    chosen: answers[i] ?? -1,
    correct: q.correctAnswers.includes(answers[i]),
  }));

  return res.json({ score, passed, attempt, review, passingScore: quiz.passingScore });
}

export async function getLastAttempt(req, res) {
  const filter = { quiz: req.params.id };
  if (req.user.role === 'student') filter.student = req.user.id;

  const attempt = await QuizAttempt.findOne(filter).sort({ createdAt: -1 });
  if (!attempt) return res.status(404).json({ message: 'Aucune tentative trouvée' });
  return res.json(attempt);
}
