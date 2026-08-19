import prisma from '../config/db.js';

// Default label templates for new boards
const DEFAULT_LABELS = [
  { name: 'Bug', color: '#ef4444' },
  { name: 'Feature', color: '#3b82f6' },
  { name: 'High Priority', color: '#f59e0b' },
  { name: 'Design', color: '#ec4899' },
  { name: 'DevOps', color: '#8b5cf6' },
  { name: 'Docs', color: '#10b981' },
];

const DEFAULT_LISTS = [
  { name: 'To Do', position: 1000.0 },
  { name: 'In Progress', position: 2000.0 },
  { name: 'Under Review', position: 3000.0 },
  { name: 'Done', position: 4000.0 },
];

export async function getBoards(req, res, next) {
  try {
    const userId = req.user.id;

    // Fetch boards where user is a member
    const memberships = await prisma.boardMember.findMany({
      where: { userId },
      include: {
        board: {
          include: {
            owner: {
              select: { id: true, name: true, email: true, avatarUrl: true },
            },
            members: {
              include: {
                user: {
                  select: { id: true, name: true, email: true, avatarUrl: true },
                },
              },
            },
            _count: {
              select: { lists: true },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const boards = memberships.map((m) => ({
      ...m.board,
      userRole: m.role,
    }));

    return res.status(200).json({
      success: true,
      data: { boards },
    });
  } catch (error) {
    next(error);
  }
}

export async function getBoardById(req, res, next) {
  try {
    const { boardId } = req.params;

    const board = await prisma.board.findUnique({
      where: { id: boardId },
      include: {
        owner: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, avatarUrl: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        labels: {
          orderBy: { name: 'asc' },
        },
        lists: {
          orderBy: { position: 'asc' },
          include: {
            cards: {
              orderBy: { position: 'asc' },
              include: {
                labels: {
                  include: {
                    label: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!board) {
      return res.status(404).json({
        success: false,
        message: 'Board not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        board: {
          ...board,
          userRole: req.boardMembership?.role || 'VIEWER',
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function createBoard(req, res, next) {
  try {
    const { name, description, color = '#6366f1', createDefaultLists = true } = req.body;
    const userId = req.user.id;

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create board
      const board = await tx.board.create({
        data: {
          name: name.trim(),
          description: description?.trim() || null,
          color,
          ownerId: userId,
        },
      });

      // 2. Add creator as OWNER member
      await tx.boardMember.create({
        data: {
          boardId: board.id,
          userId,
          role: 'OWNER',
        },
      });

      // 3. Create default labels
      await tx.label.createMany({
        data: DEFAULT_LABELS.map((lbl) => ({
          boardId: board.id,
          name: lbl.name,
          color: lbl.color,
        })),
      });

      // 4. Optionally create default lists
      if (createDefaultLists) {
        await tx.list.createMany({
          data: DEFAULT_LISTS.map((lst) => ({
            boardId: board.id,
            name: lst.name,
            position: lst.position,
          })),
        });
      }

      return board;
    });

    return res.status(201).json({
      success: true,
      message: 'Board created successfully.',
      data: { board: result },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateBoard(req, res, next) {
  try {
    const { boardId } = req.params;
    const { name, description, color } = req.body;

    const data = {};
    if (name !== undefined) data.name = name.trim();
    if (description !== undefined) data.description = description ? description.trim() : null;
    if (color !== undefined) data.color = color;

    const updated = await prisma.board.update({
      where: { id: boardId },
      data,
    });

    return res.status(200).json({
      success: true,
      message: 'Board updated successfully.',
      data: { board: updated },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteBoard(req, res, next) {
  try {
    const { boardId } = req.params;

    await prisma.board.delete({
      where: { id: boardId },
    });

    return res.status(200).json({
      success: true,
      message: 'Board deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}
