const apiPort = process.env.API_PORT || '3001';

console.log(`[dev] Starting Hono API server on port ${apiPort} and Vite client on port 5173...`);

const serverProc = Bun.spawn(['bun', '--watch', 'server/index.ts'], {
  env: {
    ...process.env,
    PORT: apiPort,
    IP: '127.0.0.1',
  },
  stdout: 'inherit',
  stderr: 'inherit',
});

const clientProc = Bun.spawn(['bun', 'run', 'dev:client'], {
  env: {
    ...process.env,
    API_PORT: apiPort,
  },
  stdout: 'inherit',
  stderr: 'inherit',
});

/** Terminates both the Hono watcher and Vite dev server cleanly when stopping `bun run dev`. */
const shutdown = () => {
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

await Promise.race([serverProc.exited, clientProc.exited]);
shutdown();

export {};

