import app from './app.js';
import { ENV } from './config/env.js';
import prisma from './config/db.js';

async function startServer() {
  try {
    // Verify database connection
    await prisma.$connect();
    console.log('✓ Successfully connected to PostgreSQL via Prisma');

    const server = app.listen(ENV.PORT, () => {
      console.log(`🚀 ScrapBoard API Server running at http://localhost:${ENV.PORT}`);
      console.log(`📡 Environment: ${ENV.NODE_ENV}`);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`\nReceived ${signal}. Gracefully shutting down ScrapBoard server...`);
      server.close(async () => {
        await prisma.$disconnect();
        console.log('Prisma disconnected. Server closed cleanly.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Fatal Server Initialization Error:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();
