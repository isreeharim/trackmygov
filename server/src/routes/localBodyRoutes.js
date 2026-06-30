import { Router } from 'express';
import { body } from 'express-validator';
import validate from '../middleware/validate.js';
import { protect, authorize } from '../middleware/auth.js';
import {
  getLocalBodies,
  getLocalBody,
  createLocalBody,
  updateLocalBody,
  deleteLocalBody,
} from '../controllers/localBodyController.js';

const router = Router();

router.get('/', getLocalBodies);
router.get('/:id', getLocalBody);

const validators = [
  body('name').trim().notEmpty().withMessage('Local body name is required'),
  body('district').notEmpty().withMessage('District is required'),
  body('type').notEmpty().withMessage('Type is required'),
];

router.post('/', protect, authorize('admin'), validators, validate, createLocalBody);
router.put('/:id', protect, authorize('admin'), updateLocalBody);
router.delete('/:id', protect, authorize('admin'), deleteLocalBody);

export default router;
