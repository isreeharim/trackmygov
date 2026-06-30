import { Router } from 'express';
import { body } from 'express-validator';
import validate from '../middleware/validate.js';
import { protect, authorize } from '../middleware/auth.js';
import {
  getDistricts,
  getDistrict,
  getDistrictLocalBodies,
  createDistrict,
  updateDistrict,
  deleteDistrict,
} from '../controllers/districtController.js';

const router = Router();

router.get('/', getDistricts);
router.get('/:id', getDistrict);
router.get('/:id/local-bodies', getDistrictLocalBodies);

const validators = [
  body('name').trim().notEmpty().withMessage('District name is required'),
  body('state').notEmpty().withMessage('State is required'),
];

router.post('/', protect, authorize('admin'), validators, validate, createDistrict);
router.put('/:id', protect, authorize('admin'), updateDistrict);
router.delete('/:id', protect, authorize('admin'), deleteDistrict);

export default router;
