import { z } from 'zod';

export const authSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8)
  })
});

export const profileSchema = z.object({
  body: z.object({
    displayName: z.string().min(1).max(80).optional(),
    region: z.string().min(1).max(40).optional()
  })
});

export const baselineSchema = z.object({
  body: z.object({
    region: z.string().min(1),
    commuteMode: z.enum(['car', 'bus', 'train', 'bike', 'walk']),
    commuteDistanceKm: z.number().nonnegative(),
    commuteDaysPerWeek: z.number().int().min(0).max(7),
    dietPattern: z.enum(['high_meat', 'medium_meat', 'low_meat', 'vegetarian', 'vegan']),
    homeEnergyProfile: z.enum(['high', 'medium', 'low', 'renewable']),
    flightsPerYear: z.number().int().min(0),
    shoppingFrequency: z.enum(['high', 'medium', 'low'])
  })
});

export const activitySchema = z.object({
  body: z.object({
    type: z.enum(['transport', 'food', 'home', 'shopping']),
    value: z.number().positive(),
    unit: z.string().min(1),
    metadata: z.record(z.union([z.string(), z.number()])),
    occurredAt: z.string().datetime()
  })
});

export const activityUpdateSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    value: z.number().positive().optional(),
    unit: z.string().min(1).optional(),
    metadata: z.record(z.union([z.string(), z.number()])).optional(),
    occurredAt: z.string().datetime().optional()
  })
});

export const goalSchema = z.object({
  body: z.object({
    targetMonthlyKgCo2e: z.number().positive()
  })
});
