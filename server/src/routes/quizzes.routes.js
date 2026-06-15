import { Router } from 'express';
import multer from 'multer';
import { createQuiz, getQuiz, updateQuiz, submitAttempt, getLastAttempt } from '../controllers/quizzes.controller.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const upload = multer({ storage: multer.memoryStorage() });
const router = Router();

router.use(authenticate);

router.post('/', authorize('admin'), upload.single('file'), createQuiz);
router.get('/:id', getQuiz);
router.put('/:id', authorize('admin'), updateQuiz);
router.post('/:id/attempt', authorize('student'), submitAttempt);
router.get('/:id/attempt', getLastAttempt);

export default router;
