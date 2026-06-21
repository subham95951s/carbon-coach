import { describe, expect, it } from 'vitest';
import { calculateBaseline, runWhatIfSimulation } from '../src/lib/calculator';

describe('calculateBaseline', () => {
  it('returns monthly totals and top drivers', () => {
    const result = calculateBaseline({
      region: 'global',
      commuteMode: 'car',
      commuteDistanceKm: 15,
      commuteDaysPerWeek: 5,
      dietPattern: 'medium_meat',
      homeEnergyProfile: 'medium',
      flightsPerYear: 4,
      shoppingFrequency: 'medium'
    });

    expect(result.monthlyKgCo2e).toBeGreaterThan(0);
    expect(result.breakdown).toHaveLength(5);
    expect(result.topDrivers).toHaveLength(3);
  });
});

describe('runWhatIfSimulation', () => {
  it('projects reduced monthly footprint', () => {
    const projected = runWhatIfSimulation(400, 20, 4);
    expect(projected.projectedMonthlyKgCo2e).toBe(380);
    expect(projected.deltaKgCo2e).toBe(20);
  });
});
