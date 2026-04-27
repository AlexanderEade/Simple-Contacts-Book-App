import { Router } from 'express';

/**
 * Creates and returns an Express router for the /contacts resource.
 *
 * @param {import('better-sqlite3').Database} db
 * @returns {Router}
 */
export function contactsRouter(db) {
  const router = Router();

  // ── GET /contacts ─────────────────────────────────────────────────────────
  // Returns all contacts, optionally filtered by ?search=<term>
  router.get('/', (req, res) => {
    const { search } = req.query;
    let rows;
    if (search) {
      const like = `%${search}%`;
      rows = db
        .prepare(
          `SELECT * FROM contacts
           WHERE name LIKE ? OR email LIKE ? OR phone LIKE ?
           ORDER BY name ASC`
        )
        .all(like, like, like);
    } else {
      rows = db.prepare('SELECT * FROM contacts ORDER BY name ASC').all();
    }
    res.json(rows);
  });

  // ── GET /contacts/:id ─────────────────────────────────────────────────────
  router.get('/:id', (req, res) => {
    const contact = db
      .prepare('SELECT * FROM contacts WHERE id = ?')
      .get(req.params.id);
    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    res.json(contact);
  });

  // ── POST /contacts ────────────────────────────────────────────────────────
  router.post('/', (req, res) => {
    const { name, email, phone = '', address = '', notes = '' } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'name and email are required' });
    }

    try {
      const result = db
        .prepare(
          `INSERT INTO contacts (name, email, phone, address, notes)
           VALUES (?, ?, ?, ?, ?)`
        )
        .run(name, email, phone, address, notes);

      const created = db
        .prepare('SELECT * FROM contacts WHERE id = ?')
        .get(result.lastInsertRowid);
      res.status(201).json(created);
    } catch (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(409).json({ error: 'Email already exists' });
      }
      throw err;
    }
  });

  // ── PUT /contacts/:id ─────────────────────────────────────────────────────
  router.put('/:id', (req, res) => {
    const existing = db
      .prepare('SELECT * FROM contacts WHERE id = ?')
      .get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Contact not found' });

    const {
      name = existing.name,
      email = existing.email,
      phone = existing.phone,
      address = existing.address,
      notes = existing.notes,
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'name and email are required' });
    }

    try {
      db.prepare(
        `UPDATE contacts
         SET name = ?, email = ?, phone = ?, address = ?, notes = ?,
             updatedAt = datetime('now')
         WHERE id = ?`
      ).run(name, email, phone, address, notes, req.params.id);

      const updated = db
        .prepare('SELECT * FROM contacts WHERE id = ?')
        .get(req.params.id);
      res.json(updated);
    } catch (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(409).json({ error: 'Email already exists' });
      }
      throw err;
    }
  });

  // ── DELETE /contacts/:id ──────────────────────────────────────────────────
  router.delete('/:id', (req, res) => {
    const existing = db
      .prepare('SELECT * FROM contacts WHERE id = ?')
      .get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Contact not found' });

    db.prepare('DELETE FROM contacts WHERE id = ?').run(req.params.id);
    res.status(204).send();
  });

  return router;
}
