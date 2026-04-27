import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Opens (or creates) the SQLite database, creates the contacts table if needed,
 * and seeds 10 sample contacts when the table is first created.
 *
 * @param {string} [dbPath] - Optional path to the database file. Defaults to
 *   a file called `contacts.db` in the project root. Pass `':memory:'` for an
 *   in-memory database (useful for tests).
 * @returns {import('better-sqlite3').Database}
 */
export function openDatabase(dbPath) {
  const resolvedPath =
    dbPath ?? path.join(__dirname, '..', 'contacts.db');

  const db = new Database(resolvedPath);

  // Enable WAL mode for better concurrency
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      name      TEXT    NOT NULL,
      email     TEXT    UNIQUE NOT NULL,
      phone     TEXT,
      address   TEXT,
      notes     TEXT,
      createdAt TEXT    NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT    NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Seed sample data only when the table is empty
  const count = db.prepare('SELECT COUNT(*) AS cnt FROM contacts').get().cnt;
  if (count === 0) {
    const insert = db.prepare(`
      INSERT INTO contacts (name, email, phone, address, notes)
      VALUES (@name, @email, @phone, @address, @notes)
    `);

    const seedContacts = [
      {
        name: 'Alice Johnson',
        email: 'alice.johnson@example.com',
        phone: '555-0101',
        address: '1 Maple St, Springfield',
        notes: 'Prefers email contact',
      },
      {
        name: 'Bob Smith',
        email: 'bob.smith@example.com',
        phone: '555-0102',
        address: '2 Oak Ave, Shelbyville',
        notes: '',
      },
      {
        name: 'Carol White',
        email: 'carol.white@example.com',
        phone: '555-0103',
        address: '3 Pine Rd, Capital City',
        notes: 'Birthday: March 5',
      },
      {
        name: 'David Brown',
        email: 'david.brown@example.com',
        phone: '555-0104',
        address: '4 Elm St, Ogdenville',
        notes: '',
      },
      {
        name: 'Eve Davis',
        email: 'eve.davis@example.com',
        phone: '555-0105',
        address: '5 Cedar Blvd, North Haverbrook',
        notes: 'Colleague from conference',
      },
      {
        name: 'Frank Miller',
        email: 'frank.miller@example.com',
        phone: '555-0106',
        address: '6 Birch Ln, Brockway',
        notes: '',
      },
      {
        name: 'Grace Wilson',
        email: 'grace.wilson@example.com',
        phone: '555-0107',
        address: '7 Spruce Way, Cypress Creek',
        notes: 'VIP client',
      },
      {
        name: 'Henry Moore',
        email: 'henry.moore@example.com',
        phone: '555-0108',
        address: '8 Walnut Dr, Waverly Hills',
        notes: '',
      },
      {
        name: 'Iris Taylor',
        email: 'iris.taylor@example.com',
        phone: '555-0109',
        address: '9 Chestnut Ct, Springfield',
        notes: 'Do not call after 8 pm',
      },
      {
        name: 'Jack Anderson',
        email: 'jack.anderson@example.com',
        phone: '555-0110',
        address: '10 Willow Pl, Shelbyville',
        notes: '',
      },
    ];

    const seedAll = db.transaction((contacts) => {
      for (const contact of contacts) insert.run(contact);
    });
    seedAll(seedContacts);
  }

  return db;
}
