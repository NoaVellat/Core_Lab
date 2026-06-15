import { Router } from 'express';
import multer from 'multer';
import { listUsers, importUsers, deleteUser } from '../controllers/users.controller.js';
import { authenticate, authorize } from '../middlewares/auth.js';

const upload = multer({ storage: multer.memoryStorage() });
const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/', listUsers);
router.post('/import', upload.single('file'), importUsers);
router.delete('/:id', deleteUser);

export default router;
