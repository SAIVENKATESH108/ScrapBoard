import prisma from '../config/db.js';

export async function getBoardMembers(req, res, next) {
  try {
    const { boardId } = req.params;

    const members = await prisma.boardMember.findMany({
      where: { boardId },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return res.status(200).json({
      success: true,
      data: { members },
    });
  } catch (error) {
    next(error);
  }
}

export async function inviteMember(req, res, next) {
  try {
    const { boardId } = req.params;
    const { email, role = 'EDITOR' } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    const userToInvite = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!userToInvite) {
      return res.status(404).json({
        success: false,
        message: `User with email "${normalizedEmail}" is not registered on ScrapBoard yet. Ask them to sign up!`,
      });
    }

    // Check if already a member
    const existingMembership = await prisma.boardMember.findUnique({
      where: {
        userId_boardId: {
          userId: userToInvite.id,
          boardId,
        },
      },
    });

    if (existingMembership) {
      return res.status(409).json({
        success: false,
        message: 'This user is already a collaborator on this board.',
      });
    }

    const member = await prisma.boardMember.create({
      data: {
        boardId,
        userId: userToInvite.id,
        role: ['EDITOR', 'VIEWER'].includes(role) ? role : 'EDITOR',
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: `Invited ${userToInvite.name} (${userToInvite.email}) successfully.`,
      data: { member },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateMemberRole(req, res, next) {
  try {
    const { boardId, memberId } = req.params;
    const { role } = req.body;

    if (!['EDITOR', 'VIEWER'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be either EDITOR or VIEWER.',
      });
    }

    const member = await prisma.boardMember.findUnique({
      where: { id: memberId },
    });

    if (!member || member.boardId !== boardId) {
      return res.status(404).json({
        success: false,
        message: 'Board member not found.',
      });
    }

    if (member.role === 'OWNER') {
      return res.status(400).json({
        success: false,
        message: 'Cannot change the role of the board OWNER.',
      });
    }

    const updated = await prisma.boardMember.update({
      where: { id: memberId },
      data: { role },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Member role updated successfully.',
      data: { member: updated },
    });
  } catch (error) {
    next(error);
  }
}

export async function removeMember(req, res, next) {
  try {
    const { boardId, memberId } = req.params;
    const currentUserId = req.user.id;

    const member = await prisma.boardMember.findUnique({
      where: { id: memberId },
    });

    if (!member || member.boardId !== boardId) {
      return res.status(404).json({
        success: false,
        message: 'Board member not found.',
      });
    }

    if (member.role === 'OWNER') {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove the board OWNER from the board.',
      });
    }

    // Only OWNER can remove others; any member can remove themselves (leave board)
    const isOwner = req.boardMembership?.role === 'OWNER';
    const isSelf = member.userId === currentUserId;

    if (!isOwner && !isSelf) {
      return res.status(403).json({
        success: false,
        message: 'Only the board owner can remove collaborators.',
      });
    }

    await prisma.boardMember.delete({
      where: { id: memberId },
    });

    return res.status(200).json({
      success: true,
      message: isSelf ? 'You have left the board.' : 'Collaborator removed from board.',
    });
  } catch (error) {
    next(error);
  }
}
