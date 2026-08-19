import express from 'express';
import { body } from 'express-validator';
import {
  getBoardMembers,
  inviteMember,
  updateMemberRole,
  removeMember,
} from '../controllers/memberController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  requireBoardMember,
  requireBoardEditor,
  requireBoardOwner,
} from '../middleware/rbacMiddleware.js';
import { validateRequest } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(requireAuth);

// Get members of a board
router.get('/board/:boardId', requireBoardMember, getBoardMembers);

// Invite a collaborator by email (Editors or Owners can invite)
router.post(
  '/board/:boardId/invite',
  requireBoardEditor,
  [
    body('email').isEmail().withMessage('Valid collaborator email is required'),
    body('role').optional().isIn(['EDITOR', 'VIEWER']).withMessage('Role must be EDITOR or VIEWER'),
    validateRequest,
  ],
  inviteMember
);

// Update member role (Owner only)
router.patch(
  '/board/:boardId/member/:memberId',
  requireBoardOwner,
  [
    body('role').isIn(['EDITOR', 'VIEWER']).withMessage('Role must be EDITOR or VIEWER'),
    validateRequest,
  ],
  updateMemberRole
);

// Remove member (Owner or self)
router.delete(
  '/board/:boardId/member/:memberId',
  requireBoardMember,
  removeMember
);

export default router;
