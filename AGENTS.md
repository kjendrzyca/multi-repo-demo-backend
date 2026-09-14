# Backend

- This independent repository owns the Express API and process-local task data.
- Start with `README.md` and `docs/API.md`. In a prepared multi-repo environment, read `../../AGENTS.md` for cross-repo work and the sibling `../frontend/AGENTS.md` before changing the client.
- Keep app construction in `src/app.ts` separate from the listener in `src/server.ts`; each app instance owns its own data.
- Validate HTTP input. Keep this example small: no database, authentication, shared package, or framework layers.
- Run `npm test`, `npm run typecheck`, and `npm run build` after changes.
- If behavior or API shapes change, update `docs/API.md` in the same commit and check the frontend consumer. Update `README.md` when setup or runtime commands change.
- Run Git commands from this repo. A parent-repo commit does not include this repository's changes. Do not push without approval.
