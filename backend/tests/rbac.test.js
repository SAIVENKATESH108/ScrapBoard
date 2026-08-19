import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('RBAC & Board Access Control (Integration Tests)', () => {
  let alexToken = '';
  let elenaToken = ''; // Viewer on roadmap board
  let outsiderToken = ''; // Non-member
  let roadmapBoardId = '';

  beforeAll(async () => {
    // 1. Log in Alex (Owner)
    const alexRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alex@scrapboard.io', password: 'password123' });
    alexToken = alexRes.body.data.token;

    // 2. Log in Elena (Viewer)
    const elenaRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'elena@scrapboard.io', password: 'password123' });
    elenaToken = elenaRes.body.data.token;

    // 3. Register fresh outsider user
    const outsiderEmail = `outsider_${Date.now()}@scrapboard.io`;
    const outsiderRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Outsider Test', email: outsiderEmail, password: 'password123' });
    outsiderToken = outsiderRes.body.data.token;

    // Get Alex's boards to find the roadmapBoardId
    const boardsRes = await request(app)
      .get('/api/boards')
      .set('Authorization', `Bearer ${alexToken}`);
    const roadmapBoard = boardsRes.body.data.boards.find((b) => b.name.includes('Roadmap'));
    roadmapBoardId = roadmapBoard ? roadmapBoard.id : boardsRes.body.data.boards[0].id;
  });

  it('should reject unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/boards');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should prevent outsider non-member from viewing a private board (403 Forbidden)', async () => {
    const res = await request(app)
      .get(`/api/boards/${roadmapBoardId}`)
      .set('Authorization', `Bearer ${outsiderToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Access denied');
  });

  it('should allow board members (Alex) to view board details (200 OK)', async () => {
    const res = await request(app)
      .get(`/api/boards/${roadmapBoardId}`)
      .set('Authorization', `Bearer ${alexToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.board.id).toBe(roadmapBoardId);
    expect(res.body.data.board.lists.length).toBeGreaterThan(0);
  });

  it('should prevent VIEWER (Elena) from creating a new list on the board (403 Forbidden)', async () => {
    const res = await request(app)
      .post(`/api/lists/board/${roadmapBoardId}`)
      .set('Authorization', `Bearer ${elenaToken}`)
      .send({ name: 'Unauthorized Viewer List' });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Forbidden');
  });

  it('should allow OWNER / EDITOR (Alex) to create a new list (201 Created)', async () => {
    const res = await request(app)
      .post(`/api/lists/board/${roadmapBoardId}`)
      .set('Authorization', `Bearer ${alexToken}`)
      .send({ name: 'Integration Test List' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.list.name).toBe('Integration Test List');

    // Clean up created list
    await request(app)
      .delete(`/api/lists/${res.body.data.list.id}`)
      .set('Authorization', `Bearer ${alexToken}`);
  });
});
