import { randomUUID } from 'node:crypto';
import express from 'express';
import type { ErrorRequestHandler } from 'express';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export function createApp({ environment = 'standalone' } = {}) {
  const app = express();
  const tasks: Task[] = [
    { id: randomUUID(), title: 'Try the demo', completed: false },
    { id: randomUUID(), title: 'Run another worktree', completed: false },
  ];

  app.use(express.json({ limit: '8kb' }));
  app.get('/api/health', (_req, res) => res.json({ ok: true, environment }));
  app.get('/api/tasks', (_req, res) => res.json(tasks));

  app.post('/api/tasks', (req, res) => {
    const title: unknown = req.body?.title;
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 200) {
      res.status(400).json({ error: 'Title must contain 1 to 200 characters.' });
      return;
    }
    const task = { id: randomUUID(), title: title.trim(), completed: false };
    tasks.push(task);
    res.status(201).json(task);
  });

  app.patch('/api/tasks/:id', (req, res) => {
    if (typeof req.body?.completed !== 'boolean') {
      res.status(400).json({ error: 'Completed must be a boolean.' });
      return;
    }
    const task = tasks.find((item) => item.id === req.params.id);
    if (!task) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    task.completed = req.body.completed;
    res.json(task);
  });

  app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));
  const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
    const status = error.status === 413 ? 413 : error.status === 400 ? 400 : 500;
    res.status(status).json({ error: status === 500 ? 'Internal server error.' : 'Invalid request body.' });
  };
  app.use(handleError);
  return app;
}
