# Demo backend

A small Express + TypeScript task API. Tasks live in the process and reset to two examples on restart. No authentication or database; use only local demo data.

Requires Node.js 22.12+ and npm. From this repository:

```bash
bash setup.sh
npm run dev
```

Standalone address: `http://127.0.0.1:3001`. The parent demo sets `DEMO_API_PORT` and `DEMO_ENVIRONMENT` for each worktree. The listener binds to loopback and fails if its port is occupied.

```bash
npm test
npm run typecheck
npm run build
```

See [API contract](docs/API.md). Source execution uses Node's TypeScript stripping; type checking remains a separate command. Development watch restarts also reset tasks.
