# Simple Contacts Book App

A minimal **contacts-book REST API** built with **Node.js**, **Express**, and **SQLite**.  
The server ships with 10 sample contacts and exposes a full CRUD interface over HTTPS.

> **ISTM 455 – Cybersecurity Management** | Final Project — *AI in Software Development*

---

## Tech Stack

| Concern       | Technology                          |
|---------------|-------------------------------------|
| Runtime       | Node.js 20                          |
| Web framework | Express 4                           |
| Database      | SQLite (via `better-sqlite3`)        |
| Package mgmt  | npm                                 |
| Testing       | Vitest + Supertest                  |
| Containers    | Docker / Docker Compose             |
| TLS           | Self-signed certificate (`server.pem`) generated with OpenSSL |

---

## Project Structure

```
.
├── src/
│   ├── app.js            # Express application factory
│   ├── server.js         # HTTPS entry-point
│   ├── database.js       # SQLite setup & seed data
│   └── routes/
│       └── contacts.js   # CRUD route handlers
├── tests/
│   └── contacts.test.js  # Vitest + Supertest tests
├── Dockerfile
├── docker-compose.yml
├── generate-cert.sh      # Helper script to (re)create server.pem
├── package.json
└── server.pem            # Self-signed certificate (key + cert, not committed)
```

---

## API Endpoints

| Method | Path             | Description                              |
|--------|-----------------|------------------------------------------|
| GET    | `/health`        | Health-check                             |
| GET    | `/contacts`      | List all contacts (supports `?search=`)  |
| GET    | `/contacts/:id`  | Get a single contact                     |
| POST   | `/contacts`      | Create a new contact                     |
| PUT    | `/contacts/:id`  | Update an existing contact               |
| DELETE | `/contacts/:id`  | Delete a contact                         |

### Contact schema

```json
{
  "id":        1,
  "name":      "Alice Johnson",
  "email":     "alice.johnson@example.com",
  "phone":     "555-0101",
  "address":   "1 Maple St, Springfield",
  "notes":     "Prefers email contact",
  "createdAt": "2024-01-01 00:00:00",
  "updatedAt": "2024-01-01 00:00:00"
}
```

---

## Installation & Quick Start

### Prerequisites

- **Node.js ≥ 20** and **npm ≥ 10**
- **OpenSSL** (to generate the TLS certificate)
- _(Optional)_ **Docker** and **Docker Compose**

### 1 – Clone the repository

```bash
git clone https://github.com/AlexanderEade/Simple-Contacts-Book-App.git
cd Simple-Contacts-Book-App
```

### 2 – Install dependencies

```bash
npm install
```

### 3 – Generate the self-signed TLS certificate

The certificate combines the private key and the certificate into a single
`server.pem` file (not committed to source control).

```bash
bash generate-cert.sh
```

Or run the OpenSSL command directly:

```bash
openssl req -x509 -newkey rsa:4096 -days 365 -nodes \
  -keyout /tmp/key.pem -out /tmp/cert.pem \
  -subj "/C=US/ST=State/L=City/O=SimpleContactsBook/CN=localhost"
cat /tmp/key.pem /tmp/cert.pem > server.pem
```

### 4 – Start the server

```bash
npm start
```

The API will be available at **`https://localhost:3000`**.  
_(Because the certificate is self-signed, browsers / curl will require you to accept
the certificate or use the `-k` flag.)_

```bash
curl -k https://localhost:3000/contacts
```

---

## npm Scripts

| Script         | Description                          |
|----------------|--------------------------------------|
| `npm start`    | Start the HTTPS server               |
| `npm run dev`  | Start with `--watch` (auto-restart)  |
| `npm test`     | Run the full Vitest test suite       |

---

## Running Tests

```bash
npm test
```

Tests use an **in-memory SQLite database** so they are fully isolated and leave
no files on disk.

---

## Docker Deployment

### Build & run with Docker

```bash
# Build the image (server.pem must already exist)
docker build -t contacts-api .

# Run the container
docker run -p 3000:3000 contacts-api
```

### Deploy with Docker Compose

```bash
docker compose up --build
```

The SQLite database is persisted in a named Docker volume (`contacts-data`).

To stop:

```bash
docker compose down
```

---

## Generating a New Certificate

To regenerate the certificate at any time run:

```bash
bash generate-cert.sh
```

and restart the server (or rebuild the Docker image).

---

## License

MIT
