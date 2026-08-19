import express from 'express';
import { body } from 'express-validator';
import {
  getBoards,
  getBoardById,
  createBoard,
  updateBoard,
  deleteBoard,
} from '../controllers/boardController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  requireBoardMember,
  requireBoardEditor,
  requireBoardOwner,
} from '../middleware/rbacMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', getBoards);

router.get('/:boardId', requireBoardMember, getBoardById);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Board name is required'),
    validateRequest,
  ],
  createBoard
);

router.put(
  '/:boardId',
  requireBoardEditor,
  [
    body('name').optional().trim().notEmpty().withMessage('Board name cannot be empty'),
    validateRequest,
  ],
  updateBoard
);

router.delete('/:boardId', requireBoardOwner, deleteBoard);

export default router;
