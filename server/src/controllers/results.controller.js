import QuizAttempt from '../models/QuizAttempt.js';

export async function allResults(req, res) {
  const attempts = await QuizAttempt.find()
    .populate('student', 'email')
    .populate('quiz', 'title passingScore')
    .sort({ createdAt: -1 });
  return res.json(attempts);
}

export async function userResults(req, res) {
  const attempts = await QuizAttempt.find({ student: req.params.userId })
    .populate('quiz', 'title passingScore')
    .sort({ createdAt: -1 });
  return res.json(attempts);
}
