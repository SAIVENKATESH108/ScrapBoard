import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('Card Reordering & Movement (Integration Tests)', () => {
  let token = '';
  let boardId = '';
  let listAId = '';
  let listBId = '';
  let card1Id = '';
  let card2Id = '';
  let card3Id = '';

  beforeAll(async () => {
    // 1. Login Alex
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alex@scrapboard.io', password: 'password123' });
    token = loginRes.body.data.token;

    // 2. Create isolated test board
    const boardRes = await request(app)
      .post('/api/boards')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Card Movement Test Board', createDefaultLists: false });
    boardId = boardRes.body.data.board.id;

    // 3. Create List A and List B
    const listARes = await request(app)
      .post(`/api/lists/board/${boardId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'List Alpha', position: 1000.0 });
    listAId = listARes.body.data.list.id;

    const listBRes = await request(app)
      .post(`/api/lists/board/${boardId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'List Beta', position: 2000.0 });
    listBId = listBRes.body.data.list.id;

    // 4. Create 3 cards in List A with positions 1000, 2000, 3000
    const c1Res = await request(app)
      .post(`/api/cards/list/${listAId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Task 1', position: 1000.0 });
    card1Id = c1Res.body.data.card.id;

    const c2Res = await request(app)
      .post(`/api/cards/list/${listAId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Task 2', position: 2000.0 });
    card2Id = c2Res.body.data.card.id;

    const c3Res = await request(app)
      .post(`/api/cards/list/${listAId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Task 3', position: 3000.0 });
    card3Id = c3Res.body.data.card.id;
  });

  it('should reorder Card 3 between Card 1 and Card 2 in the same list', async () => {
    // Moving Card 3 between 1000 (Card 1) and 2000 (Card 2) -> calculated pos should be 1500
    const moveRes = await request(app)
      .patch(`/api/cards/${card3Id}/move`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        targetListId: listAId,
        prevPosition: 1000.0,
        nextPosition: 2000.0,
      });

    expect(moveRes.status).toBe(200);
    expect(moveRes.body.success).toBe(true);
    expect(moveRes.body.data.card.position).toBe(1500.0);
    expect(moveRes.body.data.card.listId).toBe(listAId);

    // Verify ordering in board query
    const boardRes = await request(app)
      .get(`/api/boards/${boardId}`)
      .set('Authorization', `Bearer ${token}`);

    const targetList = boardRes.body.data.board.lists.find((l) => l.id === listAId);
    const cardTitles = targetList.cards.map((c) => c.title);
    expect(cardTitles).toEqual(['Task 1', 'Task 3', 'Task 2']);
  });

  it('should move Card 1 from List Alpha to List Beta at position 1000', async () => {
    const moveRes = await request(app)
      .patch(`/api/cards/${card1Id}/move`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        targetListId: listBId,
        prevPosition: null,
        nextPosition: null, // first card in empty list -> 1000.0
      });

    expect(moveRes.status).toBe(200);
    expect(moveRes.body.success).toBe(true);
    expect(moveRes.body.data.card.listId).toBe(listBId);

    // Verify List Alpha has 2 cards and List Beta has 1 card
    const boardRes = await request(app)
      .get(`/api/boards/${boardId}`)
      .set('Authorization', `Bearer ${token}`);

    const listAlpha = boardRes.body.data.board.lists.find((l) => l.id === listAId);
    const listBeta = boardRes.body.data.board.lists.find((l) => l.id === listBId);

    expect(listAlpha.cards.length).toBe(2);
    expect(listBeta.cards.length).toBe(1);
    expect(listBeta.cards[0].title).toBe('Task 1');
  });
});
