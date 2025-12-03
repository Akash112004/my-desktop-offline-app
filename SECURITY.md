Security & Production Notes
==========================

1) Transport Security
- Use HTTPS (TLS) for any remote CouchDB endpoints. Put CouchDB behind an Nginx reverse proxy with TLS certificates (Let's Encrypt or your CA).

2) Authentication
- Avoid hardcoding credentials. Use a short-lived token strategy (JWT) or CouchDB cookie-based sessions issued by a backend (Django) service.

3) Secrets
- Store secrets in environment variables or a secret manager. Add `.env` to `.gitignore` (already present).

4) CORS & Origin
- For desktop Electron apps, prefer using `contextIsolation` and preload script. Limit CORS on CouchDB to only trusted origins or use localhost-only bindings.

5) Encryption at rest
- If required, encrypt sensitive payload fields locally before writing to PouchDB using a key derived from user credentials. Keep key rotation and backup strategies in mind.

6) Backups
- Regularly snapshot CouchDB data volume and keep remote replication backups. Use `docker exec couchdb curl -X POST http://localhost:5984/_compact` to run compaction as maintenance.

7) Production replication
- Use reverse proxy to enforce TLS and basic rate-limiting. Consider an auth proxy (Django) that validates user and issues short-lived CouchDB tokens.

8) Monitoring & Auditing
- Emit replication and conflict events to a central logging service or push to CouchDB `changes` feed for analytics. Keep `conflict:*` docs for auditing.
