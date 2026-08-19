import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting ScrapBoard database seeding...');

  // 1. Clean existing records safely
  await prisma.cardLabel.deleteMany();
  await prisma.card.deleteMany();
  await prisma.list.deleteMany();
  await prisma.label.deleteMany();
  await prisma.boardMember.deleteMany();
  await prisma.board.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  // 2. Create Users
  const alex = await prisma.user.create({
    data: {
      email: 'alex@scrapboard.io',
      name: 'Alex Rivera',
      passwordHash,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  });

  const sarah = await prisma.user.create({
    data: {
      email: 'sarah@scrapboard.io',
      name: 'Sarah Chen',
      passwordHash,
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    },
  });

  const marcus = await prisma.user.create({
    data: {
      email: 'marcus@scrapboard.io',
      name: 'Marcus Vance',
      passwordHash,
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    },
  });

  const elena = await prisma.user.create({
    data: {
      email: 'elena@scrapboard.io',
      name: 'Elena Rostova',
      passwordHash,
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    },
  });

  console.log('✓ Created 4 demo users');

  // 3. Create Main Demo Board: "🚀 ScrapBoard v2.0 Roadmap"
  const roadmapBoard = await prisma.board.create({
    data: {
      name: '🚀 ScrapBoard v2.0 Roadmap',
      description: 'Core engineering milestones, fractional indexing engine, and drag-and-drop architecture.',
      color: '#6366f1',
      ownerId: alex.id,
    },
  });

  // Memberships
  await prisma.boardMember.createMany({
    data: [
      { boardId: roadmapBoard.id, userId: alex.id, role: 'OWNER' },
      { boardId: roadmapBoard.id, userId: sarah.id, role: 'EDITOR' },
      { boardId: roadmapBoard.id, userId: marcus.id, role: 'EDITOR' },
      { boardId: roadmapBoard.id, userId: elena.id, role: 'VIEWER' },
    ],
  });

  // Labels
  const labels = await Promise.all([
    prisma.label.create({ data: { boardId: roadmapBoard.id, name: 'Feature', color: '#3b82f6' } }),
    prisma.label.create({ data: { boardId: roadmapBoard.id, name: 'High Priority', color: '#ef4444' } }),
    prisma.label.create({ data: { boardId: roadmapBoard.id, name: 'Design', color: '#ec4899' } }),
    prisma.label.create({ data: { boardId: roadmapBoard.id, name: 'Backend', color: '#8b5cf6' } }),
    prisma.label.create({ data: { boardId: roadmapBoard.id, name: 'DevOps', color: '#10b981' } }),
    prisma.label.create({ data: { boardId: roadmapBoard.id, name: 'Bug', color: '#f97316' } }),
  ]);

  const [lblFeature, lblHighPriority, lblDesign, lblBackend, lblDevOps, lblBug] = labels;

  // Lists
  const listBacklog = await prisma.list.create({
    data: { boardId: roadmapBoard.id, name: 'Backlog', position: 1000.0 },
  });
  const listToDo = await prisma.list.create({
    data: { boardId: roadmapBoard.id, name: 'To Do', position: 2000.0 },
  });
  const listInProgress = await prisma.list.create({
    data: { boardId: roadmapBoard.id, name: 'In Progress', position: 3000.0 },
  });
  const listCodeReview = await prisma.list.create({
    data: { boardId: roadmapBoard.id, name: 'Code Review', position: 4000.0 },
  });
  const listDone = await prisma.list.create({
    data: { boardId: roadmapBoard.id, name: 'Done', position: 5000.0 },
  });

  // Cards with Labels and Due Dates
  const now = new Date();
  const futureDate = (days) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  const pastDate = (days) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  // Backlog Cards
  const c1 = await prisma.card.create({
    data: {
      listId: listBacklog.id,
      title: 'Integrate WebSockets / Socket.io for Zero-Latency Broadcasts',
      description: 'Upgrade the active polling synchronization to full bi-directional event stream with cursor presence indicators.',
      dueDate: futureDate(14),
      position: 1000.0,
      labels: { create: [{ labelId: lblBackend.id }, { labelId: lblFeature.id }] },
    },
  });

  const c2 = await prisma.card.create({
    data: {
      listId: listBacklog.id,
      title: 'Activity Feed & Audit Log Table',
      description: 'Track who moved which card, edited titles, and updated roles with timestamped JSON metadata.',
      dueDate: futureDate(21),
      position: 2000.0,
      labels: { create: [{ labelId: lblFeature.id }] },
    },
  });

  // To Do Cards
  const c3 = await prisma.card.create({
    data: {
      listId: listToDo.id,
      title: 'Render.com Deployment Configuration',
      description: 'Configure render.yaml blueprint with healthcheck endpoint and environment secrets.',
      dueDate: futureDate(3),
      position: 1000.0,
      labels: { create: [{ labelId: lblDevOps.id }] },
    },
  });

  const c4 = await prisma.card.create({
    data: {
      listId: listToDo.id,
      title: 'Markdown Card Description Previewer',
      description: 'Enable live markdown rendering in card description editor with code block syntax highlighting.',
      dueDate: futureDate(5),
      position: 2000.0,
      labels: { create: [{ labelId: lblDesign.id }, { labelId: lblFeature.id }] },
    },
  });

  // In Progress Cards
  const c5 = await prisma.card.create({
    data: {
      listId: listInProgress.id,
      title: 'Fractional Position Calculation & Rebalancing Engine',
      description: 'Calculate midpoints `(prev + next) / 2` for O(1) database writes without touching sibling records.',
      dueDate: futureDate(1),
      position: 1000.0,
      labels: { create: [{ labelId: lblHighPriority.id }, { labelId: lblBackend.id }] },
    },
  });

  const c6 = await prisma.card.create({
    data: {
      listId: listInProgress.id,
      title: '@dnd-kit Smooth Drag Overlay Integration',
      description: 'Implement drag overlays with custom sensor tolerances to prevent accidental drag initiation during text selection.',
      dueDate: futureDate(2),
      position: 2000.0,
      labels: { create: [{ labelId: lblFeature.id }] },
    },
  });

  // Code Review Cards
  const c7 = await prisma.card.create({
    data: {
      listId: listCodeReview.id,
      title: 'RBAC Authorization Middleware & Security Guardrails',
      description: 'Ensure VIEWER role cannot edit boards or drag cards, and non-members cannot read private boards.',
      dueDate: futureDate(0),
      position: 1000.0,
      labels: { create: [{ labelId: lblBackend.id }] },
    },
  });

  // Done Cards
  const c8 = await prisma.card.create({
    data: {
      listId: listDone.id,
      title: 'PostgreSQL Relational Schema with Prisma ORM',
      description: 'Structured relations for Users, Boards, BoardMembers, Lists, Cards, Labels, and CardLabels.',
      dueDate: pastDate(2),
      position: 1000.0,
      labels: { create: [{ labelId: lblBackend.id }, { labelId: lblDevOps.id }] },
    },
  });

  const c9 = await prisma.card.create({
    data: {
      listId: listDone.id,
      title: 'JWT Authentication Flow with BCrypt Password Hashing',
      description: 'Stateless secure authentication with token payload inspection and user profile endpoints.',
      dueDate: pastDate(1),
      position: 2000.0,
      labels: { create: [{ labelId: lblBackend.id }] },
    },
  });

  // 4. Create Secondary Board for Sarah
  const designBoard = await prisma.board.create({
    data: {
      name: '🎨 ScrapBoard UI & Brand System',
      description: 'Design tokens, HSL palettes, glassmorphism cards, and interactive micro-animations.',
      color: '#ec4899',
      ownerId: sarah.id,
    },
  });

  await prisma.boardMember.createMany({
    data: [
      { boardId: designBoard.id, userId: sarah.id, role: 'OWNER' },
      { boardId: designBoard.id, userId: alex.id, role: 'EDITOR' },
    ],
  });

  const dList1 = await prisma.list.create({
    data: { boardId: designBoard.id, name: 'Design Concepts', position: 1000.0 },
  });
  const dList2 = await prisma.list.create({
    data: { boardId: designBoard.id, name: 'Approved Assets', position: 2000.0 },
  });

  await prisma.card.create({
    data: {
      listId: dList1.id,
      title: 'Dark Mode Glassmorphic Card Styles',
      description: 'Curated gradients and semi-transparent backdrops with smooth hover elevation.',
      position: 1000.0,
    },
  });

  console.log('✓ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
