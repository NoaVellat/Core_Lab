import { Router } from 'express';
import { createLesson, getLesson, updateLesson, deleteLesson } from '../controllers/lessons.controller.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate);

router.post('/', authorize('admin'), createLesson);
router.get('/:id', getLesson);
router.put('/:id', authorize('admin'), updateLesson);
router.delete('/:id', authorize('admin'), deleteLesson);

export default router;
