import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { goalSchema } from '../schemas';

export const goalsRouter = Router();

goalsRouter.post('/', requireAuth, validate(goalSchema), async (req, res) => {
  await prisma.goal.updateMany({ where: { userId: req.userId! }, data: { active: false } });
  const goal = await prisma.goal.create({
    data: {
      userId: req.userId!,
      targetMonthlyKgCo2e: req.body.targetMonthlyKgCo2e,
      active: true
    }
  });
  res.status(201).json({ goal });
});

goalsRouter.get('/current', requireAuth, async (req, res) => {
  const goal = await prisma.goal.findFirst({
    where: { userId: req.userId!, active: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json({ goal });
});
