import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const secret = process.env.JWT_SECRET || 'dev-secret';

interface AuthUser {
  _id: { toString(): string };
  email: string;
}

export function signToken(user: AuthUser) {
  return jwt.sign({ id: user._id, email: user.email }, secret, { expiresIn: '7d' });
}

export function authRequired(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    req.userId = (jwt.verify(header.slice(7), secret) as jwt.JwtPayload & { id: string }).id;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

export function authOptional(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    try {
      req.userId = (jwt.verify(header.slice(7), secret) as jwt.JwtPayload & { id: string }).id;
    } catch { /* ignore */ }
  }
  next();
}
