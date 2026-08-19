import express from 'express';
import { body } from 'express-validator';
import {
  getBoardLabels,
  createLabel,
  updateLabel,
  deleteLabel,
} from '../controllers/labelController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireBoardMember, requireBoardEditor } from '../middleware/rbacMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(requireAuth);

router.get('/board/:boardId', requireBoardMember, getBoardLabels);

router.post(
  '/board/:boardId',
  requireBoardEditor,
  [
    body('name').trim().notEmpty().withMessage('Label name is required'),
    validateRequest,
  ],
  createLabel
);

router.put(
  '/:labelId',
  requireBoardEditor,
  [
    body('name').optional().trim().notEmpty().withMessage('Label name cannot be empty'),
    validateRequest,
  ],
  updateLabel
);

router.delete('/:labelId', requireBoardEditor, deleteLabel);

export default router;
