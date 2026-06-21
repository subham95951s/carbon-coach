import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth } from '../middleware/auth';
import { calculateActivityImpact } from '../lib/calculator';

export const insightsRouter = Router();

const getPeriodStart = (period: string) => {
  const now = new Date();
  if (period === 'daily') return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (period === 'weekly') return new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
  return new Date(now.getFullYear(), now.getMonth(), 1);
};

insightsRouter.get('/aggregate', requireAuth, async (req, res) => {
  const period = String(req.query.period ?? 'monthly');
  const start = getPeriodStart(period);

  const logs = await prisma.activityLog.findMany({
    where: { userId: req.userId!, occurredAt: { gte: start } }
  });

  const byCategory = logs.reduce<Record<string, number>>((acc, log) => {
    const value = calculateActivityImpact(log.type, log.value, log.unit, log.metadata as Record<string, string | number>);
    acc[log.type] = Number(((acc[log.type] ?? 0) + value).toFixed(2));
    return acc;
  }, {});

  const currentKgCo2e = Number(Object.values(byCategory).reduce((a, b) => a + b, 0).toFixed(2));
  const baseline = await prisma.baselineAssessment.findUnique({ where: { userId: req.userId! } });

  res.json({
    period,
    currentKgCo2e,
    baselineMonthlyKgCo2e: baseline?.monthlyKgCo2e ?? null,
    trendDeltaKgCo2e: baseline ? Number((currentKgCo2e - baseline.monthlyKgCo2e).toFixed(2)) : null,
    byCategory
  });
});

insightsRouter.get('/weekly-summary', requireAuth, async (req, res) => {
  const now = new Date();
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);

  const logs = await prisma.activityLog.findMany({
    where: { userId: req.userId!, occurredAt: { gte: weekStart } }
  });

  const currentWeek = logs.reduce((sum, log) => sum + calculateActivityImpact(log.type, log.value, log.unit, log.metadata as Record<string, string | number>), 0);
  const baseline = await prisma.baselineAssessment.findUnique({ where: { userId: req.userId! } });
  const baselineWeek = ((baseline?.monthlyKgCo2e ?? 0) / 4.33);
  const estimatedSaved = Number((baselineWeek - currentWeek).toFixed(2));

  const summary = `What changed this week: You logged ${logs.length} activities with an estimated ${currentWeek.toFixed(1)} kg CO2e impact. Estimated CO2e saved vs baseline: ${estimatedSaved.toFixed(1)} kg. Suggested next action: focus on your highest-impact category next week.`;

  const saved = await prisma.weeklySummary.create({
    data: {
      userId: req.userId!,
      weekStart,
      weekEnd: now,
      text: summary,
      estimatedSavedKgCo2e: estimatedSaved
    }
  });

  res.json({ summary: saved });
});
