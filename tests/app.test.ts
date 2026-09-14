import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../src/app.ts';
import type { Task } from '../src/app.ts';

async function start(t: test.TestContext) {
  const server = createApp({ environment: 'test' }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
    server.closeAllConnections();
  }));
  const address = server.address();
  assert(address && typeof address !== 'string');
  return (path: string, init?: RequestInit) => fetch(`http://127.0.0.1:${address.port}${path}`, init);
}

test('list, create, and complete a task through HTTP', async (t) => {
  const request = await start(t);
  assert.equal((await (await request('/api/tasks')).json()).length, 2);
  const response = await request('/api/tasks', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: '  New task  ' }),
  });
  assert.equal(response.status, 201);
  const task: Task = await response.json();
  assert.equal(task.title, 'New task');
  assert.equal(task.completed, false);
  const updated = await request(`/api/tasks/${task.id}`, {
    method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ completed: true }),
  });
  assert.equal(updated.status, 200);
  assert.equal((await updated.json()).completed, true);
  const tasks: Task[] = await (await request('/api/tasks')).json();
  assert.equal(tasks.find((item) => item.id === task.id)?.completed, true);
});

test('rejects invalid input, malformed JSON, and missing tasks', async (t) => {
  const request = await start(t);
  for (const title of ['', ' ', 3, null, 'a'.repeat(201)]) {
    const response = await request('/api/tasks', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title }),
    });
    assert.equal(response.status, 400);
  }
  for (const [body, status] of [['{', 400], [JSON.stringify({ completed: 'true' }), 400], [JSON.stringify({ completed: true }), 404]] as const) {
    const response = await request('/api/tasks/missing', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body,
    });
    assert.equal(response.status, status);
    assert.equal(typeof (await response.json()).error, 'string');
  }
});

test('each app has separate in-memory tasks and reports its environment', async (t) => {
  const first = await start(t);
  const second = await start(t);
  await first('/api/tasks', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: 'First only' }),
  });
  assert.equal((await (await second('/api/tasks')).json()).length, 2);
  assert.deepEqual(await (await first('/api/health')).json(), { ok: true, environment: 'test' });
});
