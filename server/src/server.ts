import 'dotenv/config';
import { app } from './app';
import { connectDb } from './config/db';
import { env } from './config/env';
import { logger } from './utils/logger';

async function start() {
  try {
    await connectDb();
    app.listen(env.PORT, () => {
      logger.info(`Server running on http://localhost:${env.PORT}`);
    });
  } catch (err) {
    logger.error('Server start failed', err);
    process.exit(1);
  }
}

start();