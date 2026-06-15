import { Router } from 'express';
import { getProgress } from '../controllers/progress.controller.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = Router();

router.get('/', authenticate, authorize('student'), getProgress);

export default router;
