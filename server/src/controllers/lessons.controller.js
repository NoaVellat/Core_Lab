import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';

export async function createLesson(req, res) {
  const { title, htmlContent, courseId, availableAt } = req.body;
  const lesson = await Lesson.create({ title, htmlContent, course: courseId, availableAt });
  await Course.findByIdAndUpdate(courseId, { $push: { lessons: lesson._id } });
  return res.status(201).json(lesson);
}

export async function getLesson(req, res) {
  const lesson = await Lesson.findById(req.params.id).populate('course', 'title enrolledStudents');
  if (!lesson) return res.status(404).json({ message: 'Leçon non trouvée' });

  if (req.user.role === 'student') {
    const enrolled = lesson.course.enrolledStudents.some(
      (s) => s.toString() === req.user.id
    );
    if (!enrolled) return res.status(403).json({ message: 'Non inscrit au cours' });
    if (new Date(lesson.availableAt) > new Date()) {
      return res.status(403).json({ message: 'Leçon non encore disponible' });
    }
  }
  return res.json(lesson);
}

export async function updateLesson(req, res) {
  const lesson = await Lesson.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!lesson) return res.status(404).json({ message: 'Leçon non trouvée' });
  return res.json(lesson);
}

export async function deleteLesson(req, res) {
  const lesson = await Lesson.findByIdAndDelete(req.params.id);
  if (!lesson) return res.status(404).json({ message: 'Leçon non trouvée' });
  await Course.findByIdAndUpdate(lesson.course, { $pull: { lessons: lesson._id } });
  return res.json({ message: 'Leçon supprimée' });
}
