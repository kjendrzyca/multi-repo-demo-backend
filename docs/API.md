# Task API

This is the canonical API contract. The frontend accesses these routes through its Vite `/api` proxy; no CORS setup is needed.

Task shape:

```ts
type Task = { id: string; title: string; completed: boolean };
```

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| GET | `/api/health` | None | `200 { ok: true, environment: string }` |
| GET | `/api/tasks` | None | `200 Task[]` |
| POST | `/api/tasks` | `{ title: string }` | `201 Task` |
| PATCH | `/api/tasks/:id` | `{ completed: boolean }` | `200 Task` |

JSON requests use `Content-Type: application/json`. Titles are trimmed and must contain 1-200 characters. New tasks have `completed: false`; IDs are opaque strings. The PATCH route can mark a task complete or reopen it.

Invalid input returns `400 { error: string }`; missing tasks or routes return `404`. The JSON body limit is 8 KB; oversized bodies return `413`. There is no persistence, user identity, pagination, deletion, or concurrency control. Each backend process starts with its own example tasks.
