import Course from '../models/Course.js';

export async function createCourse(req, res) {
  const { title, description } = req.body;
  const course = await Course.create({ title, description });
  return res.status(201).json(course);
}

export async function listCourses(req, res) {
  let courses;
  if (req.user.role === 'admin') {
    courses = await Course.find()
      .populate('lessons', 'title availableAt')
      .sort({ createdAt: -1 });
  } else {
    courses = await Course.find({ enrolledStudents: req.user.id })
      .populate('lessons', 'title availableAt')
      .sort({ createdAt: -1 });
  }
  return res.json(courses);
}

export async function getCourse(req, res) {
  const course = await Course.findById(req.params.id)
    .populate('lessons', 'title availableAt htmlContent')
    .populate('enrolledStudents', 'email');
  if (!course) return res.status(404).json({ message: 'Cours non trouvé' });

  if (req.user.role === 'student') {
    const enrolled = course.enrolledStudents.some(
      (s) => s._id.toString() === req.user.id
    );
    if (!enrolled) return res.status(403).json({ message: 'Non inscrit à ce cours' });
  }
  return res.json(course);
}

export async function updateCourse(req, res) {
  const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!course) return res.status(404).json({ message: 'Cours non trouvé' });
  return res.json(course);
}

export async function deleteCourse(req, res) {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) return res.status(404).json({ message: 'Cours non trouvé' });
  return res.json({ message: 'Cours supprimé' });
}

export async function enrollStudents(req, res) {
  const { studentIds } = req.body;
  if (!Array.isArray(studentIds)) {
    return res.status(400).json({ message: 'studentIds doit être un tableau' });
  }
  const course = await Course.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { enrolledStudents: { $each: studentIds } } },
    { new: true }
  );
  if (!course) return res.status(404).json({ message: 'Cours non trouvé' });
  return res.json(course);
}
