import express from 'express';
import { body } from 'express-validator';
import {
  createList,
  updateList,
  updateListPosition,
  deleteList,
} from '../controllers/listController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireBoardEditor } from '../middleware/rbacMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(requireAuth);

// Create list in board
router.post(
  '/board/:boardId',
  requireBoardEditor,
  [
    body('name').trim().notEmpty().withMessage('List name is required'),
    validateRequest,
  ],
  createList
);

// Update list name
router.put(
  '/:listId',
  requireBoardEditor,
  [
    body('name').trim().notEmpty().withMessage('List name cannot be empty'),
    validateRequest,
  ],
  updateList
);

// Update list position (fractional reorder)
router.patch(
  '/:listId/position',
  requireBoardEditor,
  updateListPosition
);

// Delete list
router.delete('/:listId', requireBoardEditor, deleteList);

export default router;
