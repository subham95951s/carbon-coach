import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth } from '../middleware/auth';
import { generateRecommendations } from '../lib/recommendations';

export const recommendationsRouter = Router();

recommendationsRouter.post('/generate', requireAuth, async (req, res) => {
  const baseline = await prisma.baselineAssessment.findUnique({ where: { userId: req.userId! } });
  if (!baseline) return res.status(400).json({ error: 'Complete baseline first' });

  const generated = generateRecommendations({
    region: baseline.region,
    commuteMode: baseline.commuteMode as 'car' | 'bus' | 'train' | 'bike' | 'walk',
    commuteDistanceKm: baseline.commuteDistanceKm,
    commuteDaysPerWeek: baseline.commuteDaysPerWeek,
    dietPattern: baseline.dietPattern as 'high_meat' | 'medium_meat' | 'low_meat' | 'vegetarian' | 'vegan',
    homeEnergyProfile: baseline.homeEnergyProfile as 'high' | 'medium' | 'low' | 'renewable',
    flightsPerYear: baseline.flightsPerYear,
    shoppingFrequency: baseline.shoppingFrequency as 'high' | 'medium' | 'low'
  });

  await prisma.recommendation.deleteMany({ where: { userId: req.userId! } });

  await prisma.recommendation.createMany({
    data: generated.map((item) => ({
      userId: req.userId!,
      actionKey: item.actionKey,
      score: item.score,
      estimatedMonthlySavings: item.estimatedMonthlySavings,
      explanation: item.explanation
    }))
  });

  res.json({ recommendations: generated });
});

recommendationsRouter.get('/', requireAuth, async (req, res) => {
  const recommendations = await prisma.recommendation.findMany({
    where: { userId: req.userId! },
    orderBy: { score: 'desc' },
    take: 5
  });
  res.json({ recommendations });
});
