import { Request } from 'express';
import { SafeUser } from './models';
export interface AuthenticatedRequest extends Request {
  currentUser?: SafeUser;
  sessionId?: string;
}
