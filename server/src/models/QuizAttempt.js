import mongoose from 'mongoose';

const quizAttemptSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  answers: [{ type: Number }],
  score: { type: Number },
  passed: { type: Boolean },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('QuizAttempt', quizAttemptSchema);
