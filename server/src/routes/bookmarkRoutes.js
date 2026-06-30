import { Router } from 'express';
import { body } from 'express-validator';
import validate from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import {
  getBookmarks,
  addBookmark,
  removeBookmark,
} from '../controllers/bookmarkController.js';

const router = Router();

// All bookmark routes require authentication.
router.use(protect);

router.get('/', getBookmarks);
router.post(
  '/',
  [body('representativeId').notEmpty().withMessage('representativeId is required')],
  validate,
  addBookmark
);
router.delete('/:representativeId', removeBookmark);

export default router;
