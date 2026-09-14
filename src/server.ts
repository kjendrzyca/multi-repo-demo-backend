import { createApp } from './app.ts';

const port = Number(process.env.DEMO_API_PORT ?? 3001);
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error('DEMO_API_PORT must be an integer between 1024 and 65535.');
}
const environment = process.env.DEMO_ENVIRONMENT ?? 'standalone';
const server = createApp({ environment }).listen(port, '127.0.0.1', () => {
  console.log(`API (${environment}): http://127.0.0.1:${port}`);
});
server.on('error', (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    server.closeAllConnections();
  });
}
