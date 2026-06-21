import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { baselineSchema } from '../schemas';
import { calculateBaseline } from '../lib/calculator';

export const baselineRouter = Router();

baselineRouter.post('/', requireAuth, validate(baselineSchema), async (req, res) => {
  const result = calculateBaseline(req.body);
  const saved = await prisma.baselineAssessment.upsert({
    where: { userId: req.userId! },
    update: {
      ...req.body,
      monthlyKgCo2e: result.monthlyKgCo2e,
      transportKgCo2e: result.breakdown.find((b) => b.category === 'transport')!.monthlyKgCo2e,
      foodKgCo2e: result.breakdown.find((b) => b.category === 'food')!.monthlyKgCo2e,
      homeKgCo2e: result.breakdown.find((b) => b.category === 'home')!.monthlyKgCo2e,
      flightsKgCo2e: result.breakdown.find((b) => b.category === 'flights')!.monthlyKgCo2e,
      shoppingKgCo2e: result.breakdown.find((b) => b.category === 'shopping')!.monthlyKgCo2e,
      assumptions: result.assumptions
    },
    create: {
      userId: req.userId!,
      ...req.body,
      monthlyKgCo2e: result.monthlyKgCo2e,
      transportKgCo2e: result.breakdown.find((b) => b.category === 'transport')!.monthlyKgCo2e,
      foodKgCo2e: result.breakdown.find((b) => b.category === 'food')!.monthlyKgCo2e,
      homeKgCo2e: result.breakdown.find((b) => b.category === 'home')!.monthlyKgCo2e,
      flightsKgCo2e: result.breakdown.find((b) => b.category === 'flights')!.monthlyKgCo2e,
      shoppingKgCo2e: result.breakdown.find((b) => b.category === 'shopping')!.monthlyKgCo2e,
      assumptions: result.assumptions
    }
  });

  res.json({ baseline: saved, ...result });
});

baselineRouter.get('/current', requireAuth, async (req, res) => {
  const baseline = await prisma.baselineAssessment.findUnique({ where: { userId: req.userId! } });
  if (!baseline) return res.status(404).json({ error: 'Baseline not found' });

  const breakdown = [
    { category: 'transport', monthlyKgCo2e: baseline.transportKgCo2e },
    { category: 'food', monthlyKgCo2e: baseline.foodKgCo2e },
    { category: 'home', monthlyKgCo2e: baseline.homeKgCo2e },
    { category: 'flights', monthlyKgCo2e: baseline.flightsKgCo2e },
    { category: 'shopping', monthlyKgCo2e: baseline.shoppingKgCo2e }
  ];
  const topDrivers = [...breakdown].sort((a, b) => b.monthlyKgCo2e - a.monthlyKgCo2e).slice(0, 3);

  res.json({ baseline, breakdown, topDrivers });
});
