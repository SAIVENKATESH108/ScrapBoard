import prisma from '../config/db.js';
import { calculatePosition, needsRebalance, generateRebalancedPositions } from '../utils/positionUtils.js';

export async function createCard(req, res, next) {
  try {
    const { listId } = req.params;
    const { title, description, dueDate, labelIds = [], position } = req.body;

    let finalPosition = position;

    if (finalPosition === undefined || finalPosition === null) {
      const lastCard = await prisma.card.findFirst({
        where: { listId },
        orderBy: { position: 'desc' },
        select: { position: true },
      });
      finalPosition = calculatePosition(lastCard?.position, null);
    }

    const card = await prisma.card.create({
      data: {
        listId,
        title: title.trim(),
        description: description?.trim() || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        position: finalPosition,
        labels: {
          create: labelIds.map((labelId) => ({
            label: { connect: { id: labelId } },
          })),
        },
      },
      include: {
        labels: {
          include: {
            label: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Card created successfully.',
      data: { card },
    });
  } catch (error) {
    next(error);
  }
}

export async function getCardById(req, res, next) {
  try {
    const { cardId } = req.params;

    const card = await prisma.card.findUnique({
      where: { id: cardId },
      include: {
        list: {
          select: { id: true, name: true, boardId: true },
        },
        labels: {
          include: {
            label: true,
          },
        },
      },
    });

    if (!card) {
      return res.status(404).json({
        success: false,
        message: 'Card not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: { card },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCard(req, res, next) {
  try {
    const { cardId } = req.params;
    const { title, description, dueDate, labelIds } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description ? description.trim() : null;
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;

    const card = await prisma.$transaction(async (tx) => {
      // If labelIds is passed, sync labels
      if (Array.isArray(labelIds)) {
        await tx.cardLabel.deleteMany({
          where: { cardId },
        });

        if (labelIds.length > 0) {
          await tx.cardLabel.createMany({
            data: labelIds.map((labelId) => ({
              cardId,
              labelId,
            })),
          });
        }
      }

      return tx.card.update({
        where: { id: cardId },
        data: updateData,
        include: {
          labels: {
            include: {
              label: true,
            },
          },
        },
      });
    });

    return res.status(200).json({
      success: true,
      message: 'Card updated successfully.',
      data: { card },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Move card: updates position and optionally transfers to another list.
 * This operation is O(1) in the database thanks to fractional positioning.
 */
export async function moveCard(req, res, next) {
  try {
    const { cardId } = req.params;
    const { targetListId, prevPosition, nextPosition, position } = req.body;

    // 1. Calculate new fractional position
    let newPosition = position;
    if (newPosition === undefined || newPosition === null) {
      newPosition = calculatePosition(prevPosition, nextPosition);
    }

    // 2. Fetch current card
    const currentCard = await prisma.card.findUnique({
      where: { id: cardId },
      select: { id: true, listId: true },
    });

    if (!currentCard) {
      return res.status(404).json({
        success: false,
        message: 'Card not found.',
      });
    }

    const destinationListId = targetListId || currentCard.listId;

    // 3. Update single card row: O(1) DB write!
    const updatedCard = await prisma.card.update({
      where: { id: cardId },
      data: {
        listId: destinationListId,
        position: newPosition,
      },
      include: {
        labels: {
          include: {
            label: true,
          },
        },
      },
    });

    // 4. Check if rebalancing is needed for destination list
    if (needsRebalance(prevPosition, nextPosition)) {
      const allCardsInList = await prisma.card.findMany({
        where: { listId: destinationListId },
        orderBy: { position: 'asc' },
      });

      const rebalanced = generateRebalancedPositions(allCardsInList);

      await prisma.$transaction(
        rebalanced.map((item) =>
          prisma.card.update({
            where: { id: item.id },
            data: { position: item.position },
          })
        )
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Card moved successfully.',
      data: { card: updatedCard },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCard(req, res, next) {
  try {
    const { cardId } = req.params;

    await prisma.card.delete({
      where: { id: cardId },
    });

    return res.status(200).json({
      success: true,
      message: 'Card deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

export async function toggleCardLabel(req, res, next) {
  try {
    const { cardId, labelId } = req.params;

    const existing = await prisma.cardLabel.findUnique({
      where: {
        cardId_labelId: {
          cardId,
          labelId,
        },
      },
    });

    if (existing) {
      await prisma.cardLabel.delete({
        where: {
          cardId_labelId: {
            cardId,
            labelId,
          },
        },
      });
    } else {
      await prisma.cardLabel.create({
        data: {
          cardId,
          labelId,
        },
      });
    }

    const updatedCard = await prisma.card.findUnique({
      where: { id: cardId },
      include: {
        labels: {
          include: {
            label: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: existing ? 'Label removed from card.' : 'Label attached to card.',
      data: { card: updatedCard },
    });
  } catch (error) {
    next(error);
  }
}
