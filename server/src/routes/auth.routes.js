import { Router } from 'express';
import { login, register, forgotPassword, resetPassword, setPassword } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.js';

const router = Router();

router.post('/login', login);
router.post('/register', register);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/set-password', authenticate, setPassword);

export default router;
