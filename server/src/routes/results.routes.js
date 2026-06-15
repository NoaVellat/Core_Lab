import { Router } from 'express';
import { allResults, userResults } from '../controllers/results.controller.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/', allResults);
router.get('/:userId', userResults);

export default router;
