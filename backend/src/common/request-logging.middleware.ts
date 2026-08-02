import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class RequestLoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const startTime = Date.now();
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    res.on('finish', () => {
      const elapsed = Date.now() - startTime;
      const message = `${req.method} ${req.originalUrl} ${res.statusCode} ${elapsed}ms`;
      this.logger.log(`${message} - ${ip}`);
    });

    next();
  }
}
