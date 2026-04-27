import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { openDatabase } from '../src/database.js';
import { createApp } from '../src/app.js';

let db;
let app;

beforeAll(() => {
  // Use an in-memory database so tests are isolated and fast
  db = openDatabase(':memory:');
  app = createApp(db);
});

afterAll(() => {
  db.close();
});

// ─── Health check ────────────────────────────────────────────────────────────

describe('GET /health', () => {
  it('returns 200 with status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

// ─── Seed data ───────────────────────────────────────────────────────────────

describe('Seed data', () => {
  it('contains 10 sample contacts', async () => {
    const res = await request(app).get('/contacts');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(10);
  });
});

// ─── GET /contacts ───────────────────────────────────────────────────────────

describe('GET /contacts', () => {
  it('returns an array', async () => {
    const res = await request(app).get('/contacts');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('filters by search query', async () => {
    const res = await request(app).get('/contacts?search=alice');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0].name.toLowerCase()).toContain('alice');
  });

  it('returns empty array when search matches nothing', async () => {
    const res = await request(app).get('/contacts?search=zzznomatch');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

// ─── GET /contacts/:id ───────────────────────────────────────────────────────

describe('GET /contacts/:id', () => {
  it('returns a single contact', async () => {
    const res = await request(app).get('/contacts/1');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id', 1);
  });

  it('returns 404 for unknown id', async () => {
    const res = await request(app).get('/contacts/99999');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });
});

// ─── POST /contacts ──────────────────────────────────────────────────────────

describe('POST /contacts', () => {
  it('creates a new contact and returns 201', async () => {
    const payload = {
      name: 'Test User',
      email: 'test.user@example.com',
      phone: '555-9999',
      address: '99 Test St',
      notes: 'Created in test',
    };
    const res = await request(app).post('/contacts').send(payload);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: 'Test User', email: 'test.user@example.com' });
    expect(res.body).toHaveProperty('id');
  });

  it('returns 400 when name is missing', async () => {
    const res = await request(app)
      .post('/contacts')
      .send({ email: 'missing.name@example.com' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 when email is missing', async () => {
    const res = await request(app)
      .post('/contacts')
      .send({ name: 'No Email' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 409 on duplicate email', async () => {
    const payload = { name: 'Dup User', email: 'alice.johnson@example.com' };
    const res = await request(app).post('/contacts').send(payload);
    expect(res.status).toBe(409);
    expect(res.body).toHaveProperty('error');
  });
});

// ─── PUT /contacts/:id ───────────────────────────────────────────────────────

describe('PUT /contacts/:id', () => {
  let createdId;

  beforeAll(async () => {
    const res = await request(app).post('/contacts').send({
      name: 'Update Me',
      email: 'update.me@example.com',
    });
    createdId = res.body.id;
  });

  it('updates an existing contact', async () => {
    const res = await request(app)
      .put(`/contacts/${createdId}`)
      .send({ name: 'Updated Name', email: 'update.me@example.com', phone: '555-1111' });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'Updated Name', phone: '555-1111' });
  });

  it('returns 404 for unknown id', async () => {
    const res = await request(app)
      .put('/contacts/99999')
      .send({ name: 'Ghost', email: 'ghost@example.com' });
    expect(res.status).toBe(404);
  });

  it('returns 400 when name is cleared', async () => {
    const res = await request(app)
      .put(`/contacts/${createdId}`)
      .send({ name: '', email: 'update.me@example.com' });
    expect(res.status).toBe(400);
  });
});

// ─── DELETE /contacts/:id ────────────────────────────────────────────────────

describe('DELETE /contacts/:id', () => {
  let deleteId;

  beforeAll(async () => {
    const res = await request(app).post('/contacts').send({
      name: 'Delete Me',
      email: 'delete.me@example.com',
    });
    deleteId = res.body.id;
  });

  it('deletes a contact and returns 204', async () => {
    const res = await request(app).delete(`/contacts/${deleteId}`);
    expect(res.status).toBe(204);
  });

  it('returns 404 after deletion', async () => {
    const res = await request(app).get(`/contacts/${deleteId}`);
    expect(res.status).toBe(404);
  });

  it('returns 404 when deleting non-existent contact', async () => {
    const res = await request(app).delete('/contacts/99999');
    expect(res.status).toBe(404);
  });
});

// ─── 404 for unknown routes ───────────────────────────────────────────────────

describe('Unknown routes', () => {
  it('returns 404 for unregistered path', async () => {
    const res = await request(app).get('/unknown-path');
    expect(res.status).toBe(404);
  });
});
