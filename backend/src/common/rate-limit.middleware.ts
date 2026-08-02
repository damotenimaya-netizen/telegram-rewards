import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const routeLimits: Array<{ path: string; max: number; windowMs: number }> = [
  { path: '/admin/login', max: 10, windowMs: 10 * 60 * 1000 },
  { path: '/users/register', max: 5, windowMs: 10 * 60 * 1000 },
  { path: '/users/auth/telegram', max: 15, windowMs: 10 * 60 * 1000 },
  { path: '/tasks/', max: 30, windowMs: 60 * 1000 },
  { path: '/withdrawals/request', max: 15, windowMs: 60 * 1000 },
];

const rateStore = new Map<string, RateLimitEntry>();

@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const route = routeLimits.find((rule) => req.path.startsWith(rule.path));
    if (!route) {
      return next();
    }

    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown');
    const key = `${route.path}:${ip}`;
    const now = Date.now();
    const entry = rateStore.get(key);

    if (!entry || entry.resetAt <= now) {
      rateStore.set(key, { count: 1, resetAt: now + route.windowMs });
      return next();
    }

    if (entry.count >= route.max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', retryAfter.toString());
      return res.status(429).json({ message: 'Too many requests. Please retry later.' });
    }

    entry.count += 1;
    rateStore.set(key, entry);
    next();
  }
}
