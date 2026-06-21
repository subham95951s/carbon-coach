import type { BaselineInput, RecommendationCandidate } from '@carbon-coach/shared';

const catalog = [
  {
    actionKey: 'swap_2_car_trips_for_bike',
    estimatedMonthlySavings: 18,
    impact: 8,
    effort: 3,
    baseConfidence: 0.8,
    explanation: 'Replacing short car trips with biking cuts direct fuel emissions.'
  },
  {
    actionKey: 'meat_free_3_meals_week',
    estimatedMonthlySavings: 22,
    impact: 9,
    effort: 4,
    baseConfidence: 0.85,
    explanation: 'Reducing beef-heavy meals typically lowers food-related emissions significantly.'
  },
  {
    actionKey: 'reduce_home_energy_10_percent',
    estimatedMonthlySavings: 16,
    impact: 7,
    effort: 4,
    baseConfidence: 0.75,
    explanation: 'Lowering household energy use reduces electricity and heating emissions.'
  },
  {
    actionKey: 'buy_second_hand_twice_month',
    estimatedMonthlySavings: 12,
    impact: 6,
    effort: 3,
    baseConfidence: 0.7,
    explanation: 'Second-hand purchases avoid production emissions from new goods.'
  },
  {
    actionKey: 'replace_one_flight_with_train',
    estimatedMonthlySavings: 20,
    impact: 8,
    effort: 6,
    baseConfidence: 0.65,
    explanation: 'Rail alternatives for short-haul routes can materially lower transport emissions.'
  },
  {
    actionKey: 'weekly_no_buy_day',
    estimatedMonthlySavings: 8,
    impact: 4,
    effort: 2,
    baseConfidence: 0.7,
    explanation: 'A no-buy day each week reduces discretionary consumption footprint.'
  }
];

const clamp = (n: number, min = 0.3, max = 1) => Math.max(min, Math.min(max, n));

export function generateRecommendations(baseline: BaselineInput): Array<RecommendationCandidate & { estimatedMonthlySavings: number; score: number }> {
  const fitSignals = {
    transport: baseline.commuteMode === 'car' ? 1 : 0.6,
    food: baseline.dietPattern.includes('meat') ? 1 : 0.6,
    home: baseline.homeEnergyProfile === 'high' || baseline.homeEnergyProfile === 'medium' ? 1 : 0.7,
    flights: baseline.flightsPerYear > 2 ? 1 : 0.5,
    shopping: baseline.shoppingFrequency === 'high' ? 1 : baseline.shoppingFrequency === 'medium' ? 0.8 : 0.6
  };

  const scored = catalog.map((item) => {
    const fit = item.actionKey.includes('car') ? fitSignals.transport
      : item.actionKey.includes('meat') ? fitSignals.food
      : item.actionKey.includes('flight') ? fitSignals.flights
      : item.actionKey.includes('buy') ? fitSignals.shopping
      : fitSignals.home;

    const confidence = clamp(item.baseConfidence + (baseline.region === 'global' ? 0 : -0.05));
    const score = Number((((item.impact * fit * confidence) / item.effort) * 10).toFixed(2));

    return {
      actionKey: item.actionKey,
      impact: item.impact,
      effort: item.effort,
      fit,
      confidence,
      explanation: item.explanation,
      estimatedMonthlySavings: item.estimatedMonthlySavings,
      score
    };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, 5);
}
