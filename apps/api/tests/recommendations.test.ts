import { describe, expect, it } from 'vitest';
import { generateRecommendations } from '../src/lib/recommendations';

describe('generateRecommendations', () => {
  it('returns top 5 scored recommendations', () => {
    const recommendations = generateRecommendations({
      region: 'global',
      commuteMode: 'car',
      commuteDistanceKm: 10,
      commuteDaysPerWeek: 5,
      dietPattern: 'high_meat',
      homeEnergyProfile: 'high',
      flightsPerYear: 5,
      shoppingFrequency: 'high'
    });

    expect(recommendations).toHaveLength(5);
    expect(recommendations[0].score).toBeGreaterThanOrEqual(recommendations[1].score);
  });
});
