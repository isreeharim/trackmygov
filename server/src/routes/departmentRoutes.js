import { Router } from 'express';
import { body } from 'express-validator';
import validate from '../middleware/validate.js';
import { protect, authorize } from '../middleware/auth.js';
import {
  getDepartments,
  getDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from '../controllers/departmentController.js';

const router = Router();

router.get('/', getDepartments);
router.get('/:id', getDepartment);

const validators = [
  body('name').trim().notEmpty().withMessage('Department name is required'),
  body('level')
    .isIn(['country', 'state', 'district', 'localBody'])
    .withMessage('Level must be one of country, state, district, localBody'),
];

router.post('/', protect, authorize('admin'), validators, validate, createDepartment);
router.put('/:id', protect, authorize('admin'), updateDepartment);
router.delete('/:id', protect, authorize('admin'), deleteDepartment);

export default router;
