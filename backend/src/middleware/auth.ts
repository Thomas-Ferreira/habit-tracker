import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { sendApiError } from '../utils/apiResponse';

export interface AuthRequest<P = any, ResBody = any, ReqBody = any>
  extends Request<P, ResBody, ReqBody> {
  user?: { id: string; email: string };
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return sendApiError(res, 401, 'authentication_required', 'No token provided');

  jwt.verify(token, process.env.JWT_SECRET || '', (err, user) => {
    if (err) return sendApiError(res, 403, 'invalid_token', 'Invalid token');
    req.user = user as { id: string; email: string };
    next();
  });
};
