import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ah, httpError } from '../utils/http.js';

export const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });

export const protect = ah(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw httpError(401, 'Please sign in to continue');

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
  } catch {
    throw httpError(401, 'Your session has expired, please sign in again');
  }
  const user = await User.findById(decoded.id).select('-password');
  if (!user) throw httpError(401, 'Account not found');
  req.user = user;
  next();
});

export const admin = (req, res, next) =>
  req.user?.isAdmin ? next() : next(httpError(403, 'Admin access only'));
