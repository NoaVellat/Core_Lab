import { Router } from 'express';
import { listNotifications, markRead } from '../controllers/notifications.controller.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', listNotifications);
router.patch('/:id/read', markRead);

export default router;
