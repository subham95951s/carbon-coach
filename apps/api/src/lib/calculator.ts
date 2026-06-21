import type { BaselineInput, CategoryBreakdown } from '@carbon-coach/shared';

const commuteFactors: Record<BaselineInput['commuteMode'], number> = {
  car: 0.21,
  bus: 0.1,
  train: 0.05,
  bike: 0,
  walk: 0
};

const dietFactors: Record<BaselineInput['dietPattern'], number> = {
  high_meat: 260,
  medium_meat: 190,
  low_meat: 140,
  vegetarian: 110,
  vegan: 90
};

const homeFactors: Record<BaselineInput['homeEnergyProfile'], number> = {
  high: 240,
  medium: 160,
  low: 110,
  renewable: 70
};

const shoppingFactors: Record<BaselineInput['shoppingFrequency'], number> = {
  high: 130,
  medium: 80,
  low: 45
};

export function calculateBaseline(input: BaselineInput) {
  const transport = input.commuteDistanceKm * input.commuteDaysPerWeek * 4.33 * commuteFactors[input.commuteMode] * 2;
  const food = dietFactors[input.dietPattern];
  const home = homeFactors[input.homeEnergyProfile];
  const flights = (input.flightsPerYear * 250) / 12;
  const shopping = shoppingFactors[input.shoppingFrequency];

  const breakdown: CategoryBreakdown[] = [
    { category: 'transport', monthlyKgCo2e: Number(transport.toFixed(2)) },
    { category: 'food', monthlyKgCo2e: Number(food.toFixed(2)) },
    { category: 'home', monthlyKgCo2e: Number(home.toFixed(2)) },
    { category: 'flights', monthlyKgCo2e: Number(flights.toFixed(2)) },
    { category: 'shopping', monthlyKgCo2e: Number(shopping.toFixed(2)) }
  ];

  const monthlyKgCo2e = Number(breakdown.reduce((sum, item) => sum + item.monthlyKgCo2e, 0).toFixed(2));
  const topDrivers = [...breakdown].sort((a, b) => b.monthlyKgCo2e - a.monthlyKgCo2e).slice(0, 3);

  return {
    monthlyKgCo2e,
    breakdown,
    topDrivers,
    assumptions: 'Factors are estimated averages and should be treated as directional for behavior change planning.'
  };
}

export function calculateActivityImpact(type: string, value: number, unit: string, metadata: Record<string, string | number>) {
  if (type === 'transport') {
    const mode = String(metadata.mode || 'car') as BaselineInput['commuteMode'];
    const km = unit === 'km' ? value : value * 1.6;
    return Number((km * commuteFactors[mode]).toFixed(2));
  }
  if (type === 'food') {
    return Number((value * (metadata.mealType === 'beef' ? 6 : 2)).toFixed(2));
  }
  if (type === 'home') {
    return Number((value * 0.4).toFixed(2));
  }
  if (type === 'shopping') {
    return Number((value * 2.5).toFixed(2));
  }
  return 0;
}

export function runWhatIfSimulation(currentMonthly: number, actionMonthlySavings: number, timesPerWeek: number) {
  const projected = Number((currentMonthly - actionMonthlySavings * (timesPerWeek / 4)).toFixed(2));
  return {
    projectedMonthlyKgCo2e: Math.max(0, projected),
    deltaKgCo2e: Number((currentMonthly - Math.max(0, projected)).toFixed(2))
  };
}
