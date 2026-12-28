import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { AppLogger } from './logger.service';
import { requestContext } from './request-context';

export function httpLogger(logger: AppLogger) {
  return (req: Request, res: Response, next: NextFunction) => {
    const incoming = req.header('x-request-id');
    const requestId = incoming && /^[\w-]{1,64}$/.test(incoming) ? incoming : randomUUID();
    const start = Date.now();
    res.setHeader('x-request-id', requestId);

    res.on('close', () => {
      const path = req.originalUrl.split('?')[0]; // query strings can hold secrets
      const status = res.writableFinished ? res.statusCode : 'aborted';
      const line = `${req.method} ${path} ${status} ${Date.now() - start}ms`;

      requestContext.run({ requestId }, () => {
        if (res.statusCode >= 500) logger.error(line, 'HTTP');
        else if (res.statusCode >= 400) logger.warn(line, 'HTTP');
        else logger.log(line, 'HTTP');
      });
    });

    requestContext.run({ requestId }, next);
  };
}
