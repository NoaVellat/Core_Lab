import { Router } from 'express';
import {
  createCourse, listCourses, getCourse, updateCourse, deleteCourse, enrollStudents,
} from '../controllers/courses.controller.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', listCourses);
router.get('/:id', getCourse);
router.post('/', authorize('admin'), createCourse);
router.put('/:id', authorize('admin'), updateCourse);
router.delete('/:id', authorize('admin'), deleteCourse);
router.post('/:id/enroll', authorize('admin'), enrollStudents);

export default router;
