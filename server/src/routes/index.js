import { Router } from 'express';
import authRoutes from './authRoutes.js';
import countryRoutes from './countryRoutes.js';
import stateRoutes from './stateRoutes.js';
import districtRoutes from './districtRoutes.js';
import localBodyRoutes from './localBodyRoutes.js';
import representativeRoutes from './representativeRoutes.js';
import departmentRoutes from './departmentRoutes.js';
import bookmarkRoutes from './bookmarkRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'TrackMyGov API is running', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/countries', countryRoutes);
router.use('/states', stateRoutes);
router.use('/districts', districtRoutes);
router.use('/local-bodies', localBodyRoutes);
router.use('/representatives', representativeRoutes);
router.use('/departments', departmentRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/admin', adminRoutes);

export default router;
