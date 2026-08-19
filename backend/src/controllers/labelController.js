import prisma from '../config/db.js';

export async function getBoardLabels(req, res, next) {
  try {
    const { boardId } = req.params;

    const labels = await prisma.label.findMany({
      where: { boardId },
      orderBy: { name: 'asc' },
    });

    return res.status(200).json({
      success: true,
      data: { labels },
    });
  } catch (error) {
    next(error);
  }
}

export async function createLabel(req, res, next) {
  try {
    const { boardId } = req.params;
    const { name, color } = req.body;

    const label = await prisma.label.create({
      data: {
        boardId,
        name: name.trim(),
        color: color || '#3b82f6',
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Label created successfully.',
      data: { label },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateLabel(req, res, next) {
  try {
    const { labelId } = req.params;
    const { name, color } = req.body;

    const data = {};
    if (name !== undefined) data.name = name.trim();
    if (color !== undefined) data.color = color;

    const label = await prisma.label.update({
      where: { id: labelId },
      data,
    });

    return res.status(200).json({
      success: true,
      message: 'Label updated successfully.',
      data: { label },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteLabel(req, res, next) {
  try {
    const { labelId } = req.params;

    await prisma.label.delete({
      where: { id: labelId },
    });

    return res.status(200).json({
      success: true,
      message: 'Label deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}
