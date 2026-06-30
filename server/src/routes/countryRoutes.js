import { Router } from 'express';
import { body } from 'express-validator';
import validate from '../middleware/validate.js';
import { protect, authorize } from '../middleware/auth.js';
import {
  getCountries,
  getCountry,
  getCountryStates,
  createCountry,
  updateCountry,
  deleteCountry,
} from '../controllers/countryController.js';

const router = Router();

router.get('/', getCountries);
router.get('/:id', getCountry);
router.get('/:id/states', getCountryStates);

const validators = [
  body('name').trim().notEmpty().withMessage('Country name is required'),
  body('code').trim().notEmpty().withMessage('Country code is required'),
];

router.post('/', protect, authorize('admin'), validators, validate, createCountry);
router.put('/:id', protect, authorize('admin'), updateCountry);
router.delete('/:id', protect, authorize('admin'), deleteCountry);

export default router;
