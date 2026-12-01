import http from 'http';
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { createApp } from './app.js';
import { initializeSocketServer } from './services/socketServer.js';
import { seedIfEmpty } from './utils/seed.js';

dotenv.config();

const PORT = Number(process.env.PORT || 5000);

async function start() {
  await connectDatabase();
  await seedIfEmpty();

  const app = createApp();
  const httpServer = http.createServer(app);
  const io = initializeSocketServer(httpServer);

  const shutdown = async () => {
    io.close();
    httpServer.close(async () => {
      await disconnectDatabase().catch(() => {});
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 2000).unref();
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  httpServer.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Port ${PORT} is already in use. Another backend instance is likely already running (e.g. root "npm run dev").`
      );
      process.exit(1);
    }
    throw err;
  });

  httpServer.listen(PORT, () => {
    console.log(`New Tech Solutions Healthcare Server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

