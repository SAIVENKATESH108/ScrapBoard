import prisma from '../config/db.js';
import { calculatePosition, needsRebalance, generateRebalancedPositions } from '../utils/positionUtils.js';

export async function createList(req, res, next) {
  try {
    const { boardId } = req.params;
    const { name, position } = req.body;

    let finalPosition = position;

    // If position is not explicitly provided, place it at the end
    if (finalPosition === undefined || finalPosition === null) {
      const lastList = await prisma.list.findFirst({
        where: { boardId },
        orderBy: { position: 'desc' },
        select: { position: true },
      });
      finalPosition = calculatePosition(lastList?.position, null);
    }

    const list = await prisma.list.create({
      data: {
        boardId,
        name: name.trim(),
        position: finalPosition,
      },
      include: {
        cards: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'List created successfully.',
      data: { list },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateList(req, res, next) {
  try {
    const { listId } = req.params;
    const { name } = req.body;

    const list = await prisma.list.update({
      where: { id: listId },
      data: { name: name.trim() },
    });

    return res.status(200).json({
      success: true,
      message: 'List updated successfully.',
      data: { list },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateListPosition(req, res, next) {
  try {
    const { listId } = req.params;
    const { prevPosition, nextPosition, position } = req.body;

    let newPosition = position;
    if (newPosition === undefined) {
      newPosition = calculatePosition(prevPosition, nextPosition);
    }

    const list = await prisma.list.update({
      where: { id: listId },
      data: { position: newPosition },
    });

    // Check if rebalancing is required for the entire board's lists
    if (needsRebalance(prevPosition, nextPosition)) {
      const allLists = await prisma.list.findMany({
        where: { boardId: list.boardId },
        orderBy: { position: 'asc' },
      });
      const rebalanced = generateRebalancedPositions(allLists);
      
      await prisma.$transaction(
        rebalanced.map((item) =>
          prisma.list.update({
            where: { id: item.id },
            data: { position: item.position },
          })
        )
      );
    }

    return res.status(200).json({
      success: true,
      message: 'List position updated.',
      data: { list },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteList(req, res, next) {
  try {
    const { listId } = req.params;

    await prisma.list.delete({
      where: { id: listId },
    });

    return res.status(200).json({
      success: true,
      message: 'List deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}
