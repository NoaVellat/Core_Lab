import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';
import Quiz from '../models/Quiz.js';
import QuizAttempt from '../models/QuizAttempt.js';

export async function getProgress(req, res) {
  const courses = await Course.find({ enrolledStudents: req.user.id }).populate('lessons');
  const now = new Date();

  const result = await Promise.all(
    courses.map(async (course) => {
      const lessonsWithStatus = await Promise.all(
        course.lessons.map(async (lesson) => {
          const quiz = await Quiz.findOne({ lesson: lesson._id });
          let status = 'locked';
          if (lesson.availableAt <= now) {
            if (!quiz) {
              status = 'completed';
            } else {
              status = 'available';
              const attempt = await QuizAttempt.findOne({
                student: req.user.id,
                quiz: quiz._id,
                passed: true,
              });
              if (attempt) status = 'completed';
            }
          }
          return { lesson: { _id: lesson._id, title: lesson.title, availableAt: lesson.availableAt }, status, quiz: quiz?._id };
        })
      );

      const quizzes = await Quiz.find({ course: course._id });
      const quizzesWithStatus = await Promise.all(
        quizzes.map(async (quiz) => {
          const attempt = await QuizAttempt.findOne({
            student: req.user.id,
            quiz: quiz._id,
          }).sort({ createdAt: -1 });
          let status = 'not_attempted';
          if (attempt) status = attempt.passed ? 'passed' : 'failed';
          return { quiz: { _id: quiz._id, title: quiz.title, passingScore: quiz.passingScore }, status };
        })
      );

      const completed = lessonsWithStatus.filter((l) => l.status === 'completed').length;
      const progressPct = course.lessons.length > 0
        ? Math.round((completed / course.lessons.length) * 100)
        : 0;

      const courseCompleted =
        quizzesWithStatus.length > 0 &&
        quizzesWithStatus.every((q) => q.status === 'passed') &&
        progressPct === 100;

      return {
        course: { _id: course._id, title: course.title },
        progressPct,
        completed: courseCompleted,
        lessons: lessonsWithStatus,
        quizzes: quizzesWithStatus,
      };
    })
  );

  return res.json(result);
}
