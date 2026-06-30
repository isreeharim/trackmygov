import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { getStats, getUsers } from '../controllers/adminController.js';

const router = Router();

// Every admin route requires an authenticated admin user.
router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);

export default router;
