import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { AppLogger } from './logger/logger.service';
import { httpLogger } from './logger/http-logger.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  const origins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.enableCors({
    origin: (origin: string, cb: (arg0: null, arg1: boolean) => any) => {
      if (!origin) return cb(null, true);
      return cb(null, origins.includes(origin));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'X-Tenant-Id',
    ],
    optionsSuccessStatus: 204,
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
