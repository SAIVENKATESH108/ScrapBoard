import prisma from '../config/db.js';

/**
 * Middleware factory for Role-Based Access Control (RBAC) on Board resources.
 * Validates that req.user is a member of the target board with one of allowedRoles.
 * 
 * @param {Array<'OWNER'|'EDITOR'|'VIEWER'>} allowedRoles
 */
export function requireBoardRole(allowedRoles = ['OWNER', 'EDITOR', 'VIEWER']) {
  return async (req, res, next) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }

      // Resolve boardId from multiple potential sources
      let boardId = req.params.boardId || req.body.boardId || req.query.boardId;

      // If listId is provided in params, resolve boardId
      if (!boardId && req.params.listId) {
        const list = await prisma.list.findUnique({
          where: { id: req.params.listId },
          select: { boardId: true },
        });
        if (list) boardId = list.boardId;
      }

      // If cardId is provided in params, resolve boardId
      if (!boardId && req.params.cardId) {
        const card = await prisma.card.findUnique({
          where: { id: req.params.cardId },
          include: { list: { select: { boardId: true } } },
        });
        if (card?.list) boardId = card.list.boardId;
      }

      // If labelId is provided in params, resolve boardId
      if (!boardId && req.params.labelId) {
        const label = await prisma.label.findUnique({
          where: { id: req.params.labelId },
          select: { boardId: true },
        });
        if (label) boardId = label.boardId;
      }

      if (!boardId) {
        return res.status(400).json({
          success: false,
          message: 'Target board ID could not be identified for authorization check.',
        });
      }

      // Check membership
      const membership = await prisma.boardMember.findUnique({
        where: {
          userId_boardId: {
            userId,
            boardId,
          },
        },
        include: {
          board: {
            select: { id: true, name: true, ownerId: true },
          },
        },
      });

      if (!membership) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You are not a member of this board.',
        });
      }

      if (!allowedRoles.includes(membership.role)) {
        return res.status(403).json({
          success: false,
          message: `Forbidden. Your role (${membership.role}) does not have permission to perform this action.`,
        });
      }

      req.boardMembership = membership;
      req.resolvedBoardId = boardId;
      next();
    } catch (error) {
      console.error('RBAC Middleware Error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal authorization error.',
      });
    }
  };
}

export const requireBoardMember = requireBoardRole(['OWNER', 'EDITOR', 'VIEWER']);
export const requireBoardEditor = requireBoardRole(['OWNER', 'EDITOR']);
export const requireBoardOwner = requireBoardRole(['OWNER']);
