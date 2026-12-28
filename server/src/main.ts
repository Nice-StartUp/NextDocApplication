import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { AppLogger } from './logger/logger.service';
import { httpLogger } from './logger/http-logger.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  const logger = app.get(AppLogger);

  app.useLogger(logger);
  app.use(httpLogger(logger));

  const port = process.env.PORT ?? 4000;
  await app.listen(port);

  const base = process.env.BASE_URL ?? `http://localhost:${port}`;
  logger.log(`Server is running on ${base}`);
}
bootstrap();
