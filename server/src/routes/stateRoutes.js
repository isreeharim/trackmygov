import { Router } from 'express';
import { body } from 'express-validator';
import validate from '../middleware/validate.js';
import { protect, authorize } from '../middleware/auth.js';
import {
  getStates,
  getState,
  getStateDistricts,
  createState,
  updateState,
  deleteState,
} from '../controllers/stateController.js';

const router = Router();

router.get('/', getStates);
router.get('/:id', getState);
router.get('/:id/districts', getStateDistricts);

const validators = [
  body('name').trim().notEmpty().withMessage('State name is required'),
  body('country').notEmpty().withMessage('Country is required'),
];

router.post('/', protect, authorize('admin'), validators, validate, createState);
router.put('/:id', protect, authorize('admin'), updateState);
router.delete('/:id', protect, authorize('admin'), deleteState);

export default router;
