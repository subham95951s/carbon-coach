import { Router } from 'express';
import { prisma } from '../prisma';
import { requireAuth } from '../middleware/auth';
import { activitySchema, activityUpdateSchema } from '../schemas';
import { validate } from '../middleware/validate';

export const activitiesRouter = Router();

activitiesRouter.post('/', requireAuth, validate(activitySchema), async (req, res) => {
  const activity = await prisma.activityLog.create({
    data: {
      userId: req.userId!,
      type: req.body.type,
      value: req.body.value,
      unit: req.body.unit,
      metadata: req.body.metadata,
      occurredAt: new Date(req.body.occurredAt)
    }
  });
  res.status(201).json({ activity });
});

activitiesRouter.get('/', requireAuth, async (req, res) => {
  const activities = await prisma.activityLog.findMany({
    where: { userId: req.userId! },
    orderBy: { occurredAt: 'desc' },
    take: 100
  });
  res.json({ activities });
});

activitiesRouter.put('/:id', requireAuth, validate(activityUpdateSchema), async (req, res) => {
  const existing = await prisma.activityLog.findFirst({ where: { id: req.params.id, userId: req.userId! } });
  if (!existing) return res.status(404).json({ error: 'Activity not found' });

  const activity = await prisma.activityLog.update({
    where: { id: req.params.id },
    data: {
      ...req.body,
      occurredAt: req.body.occurredAt ? new Date(req.body.occurredAt) : undefined
    }
  });
  res.json({ activity });
});

activitiesRouter.delete('/:id', requireAuth, async (req, res) => {
  const deleted = await prisma.activityLog.deleteMany({ where: { id: req.params.id, userId: req.userId! } });
  if (deleted.count === 0) return res.status(404).json({ error: 'Activity not found' });
  res.status(204).send();
});
