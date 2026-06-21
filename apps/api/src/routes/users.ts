import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { profileSchema } from '../schemas';

export const usersRouter = Router();

usersRouter.get('/profile', requireAuth, async (req, res) => {
  const profile = await prisma.profile.findUnique({ where: { userId: req.userId! } });
  res.json({ profile });
});

usersRouter.put('/profile', requireAuth, validate(profileSchema), async (req, res) => {
  const profile = await prisma.profile.upsert({
    where: { userId: req.userId! },
    update: req.body,
    create: { userId: req.userId!, ...req.body }
  });
  res.json({ profile });
});
