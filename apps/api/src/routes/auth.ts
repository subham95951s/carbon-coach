import { Router } from 'express';
import { prisma } from '../prisma';
import { validate } from '../middleware/validate';
import { authSchema } from '../schemas';
import { hashPassword, signToken, verifyPassword } from '../utils/auth';

export const authRouter = Router();

authRouter.post('/register', validate(authSchema), async (req, res) => {
  const { email, password } = req.body;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ error: 'Email already in use' });

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: await hashPassword(password),
      profile: { create: { region: 'global' } }
    }
  });

  res.status(201).json({ token: signToken(user.id), user: { id: user.id, email: user.email } });
});

authRouter.post('/login', validate(authSchema), async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  res.json({ token: signToken(user.id), user: { id: user.id, email: user.email } });
});

authRouter.post('/logout', (_req, res) => {
  res.json({ ok: true, message: 'Logout handled client-side by token discard.' });
});
