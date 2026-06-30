import { Router } from 'express';
import { body } from 'express-validator';
import validate from '../middleware/validate.js';
import { protect, authorize } from '../middleware/auth.js';
import {
  getRepresentatives,
  getRepresentative,
  createRepresentative,
  updateRepresentative,
  deleteRepresentative,
} from '../controllers/representativeController.js';

const router = Router();

router.get('/', getRepresentatives);
router.get('/:id', getRepresentative);

const validators = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('position').trim().notEmpty().withMessage('Position is required'),
  body('level')
    .isIn(['country', 'state', 'district', 'localBody'])
    .withMessage('Level must be one of country, state, district, localBody'),
];

router.post('/', protect, authorize('admin'), validators, validate, createRepresentative);
router.put('/:id', protect, authorize('admin'), updateRepresentative);
router.delete('/:id', protect, authorize('admin'), deleteRepresentative);

export default router;
