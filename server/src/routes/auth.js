import { Router } from 'express';
import User from '../models/User.js';
import { protect, signToken } from '../middleware/auth.js';
import { ah, httpError } from '../utils/http.js';

const router = Router();

router.post(
  '/register',
  ah(async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) throw httpError(400, 'Name, email and password are required');
    if (await User.findOne({ email: String(email).toLowerCase() }))
      throw httpError(400, 'An account with this email already exists');
    const user = await User.create({ name, email, password });
    res.status(201).json({ user, token: signToken(user._id) });
  })
);

router.post(
  '/login',
  ah(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || '').toLowerCase() });
    if (!user || !(await user.matchPassword(password || '')))
      throw httpError(401, 'Incorrect email or password');
    res.json({ user, token: signToken(user._id) });
  })
);

router.get('/me', protect, (req, res) => res.json(req.user));

export default router;
