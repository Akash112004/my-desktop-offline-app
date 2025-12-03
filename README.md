# Desktop Offline App

Quick start

Prereqs: Node 18+, Docker

Local dev

1. Start CouchDB locally:

```powershell
npm run docker:up
```

2. Install dependencies and run dev (Vite + Electron):

```powershell
npm install
npm run dev
```

Build & package

```powershell
npm run build:web
npm run build:electron
```

Seed demo data (50k items)

```powershell
npm run docker:up
npm run seed
```

Tests

Unit tests (Vitest):

```powershell
npm test
```

Playwright e2e (requires app served at http://localhost:5173 or adjust test):

```powershell
npx playwright test
```

Project layout

- `docker/` - couchdb compose
- `electron/` - electron main & preload
- `src/` - vite react app
- `src/db/pouch.ts` - PouchDB helpers
- `src/services/syncService.ts` - sync manager
- `scripts/seed_sample_data.js` - bulk seed script

Security

Do not commit secrets. Use `.env` or CI secrets for production credentials.

Production & Security Notes

- Use TLS for CouchDB endpoints and put CouchDB behind Nginx reverse proxy with TLS (Let's Encrypt).
- Avoid hardcoding credentials; use a backend auth proxy to issue short-lived tokens if necessary.
- Consider field-level encryption for sensitive data in local DB.
- Regular backups and DB compaction are recommended.

