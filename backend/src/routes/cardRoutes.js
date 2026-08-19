import express from 'express';
import { body } from 'express-validator';
import {
  createCard,
  getCardById,
  updateCard,
  moveCard,
  deleteCard,
  toggleCardLabel,
} from '../controllers/cardController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireBoardMember, requireBoardEditor } from '../middleware/rbacMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(requireAuth);

// Create card in list
router.post(
  '/list/:listId',
  requireBoardEditor,
  [
    body('title').trim().notEmpty().withMessage('Card title is required'),
    validateRequest,
  ],
  createCard
);

// Get card details
router.get('/:cardId', requireBoardMember, getCardById);

// Update card details
router.put(
  '/:cardId',
  requireBoardEditor,
  [
    body('title').optional().trim().notEmpty().withMessage('Card title cannot be empty'),
    validateRequest,
  ],
  updateCard
);

// Move card (drag & drop position change and/or list transfer)
router.patch(
  '/:cardId/move',
  requireBoardEditor,
  moveCard
);

// Delete card
router.delete('/:cardId', requireBoardEditor, deleteCard);

// Toggle label on card
router.post(
  '/:cardId/labels/:labelId/toggle',
  requireBoardEditor,
  toggleCardLabel
);

export default router;
