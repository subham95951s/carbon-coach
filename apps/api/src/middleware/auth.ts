import type { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../utils/auth';

declare module 'express-serve-static-core' {
  interface Request {
    userId?: string;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  const token = auth?.startsWith('Bearer ')
    ? auth.slice(7)
    : auth?.startsWith('JWT ')
      ? auth.slice(4)
      : undefined;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    req.userId = verifyToken(token).sub;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}
