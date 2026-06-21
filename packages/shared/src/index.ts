export type Category = 'transport' | 'food' | 'home' | 'flights' | 'shopping';
export type Period = 'daily' | 'weekly' | 'monthly';

export interface BaselineInput {
  region: string;
  commuteMode: 'car' | 'bus' | 'train' | 'bike' | 'walk';
  commuteDistanceKm: number;
  commuteDaysPerWeek: number;
  dietPattern: 'high_meat' | 'medium_meat' | 'low_meat' | 'vegetarian' | 'vegan';
  homeEnergyProfile: 'high' | 'medium' | 'low' | 'renewable';
  flightsPerYear: number;
  shoppingFrequency: 'high' | 'medium' | 'low';
}

export interface CategoryBreakdown {
  category: Category;
  monthlyKgCo2e: number;
}

export interface RecommendationCandidate {
  actionKey: string;
  impact: number;
  effort: number;
  fit: number;
  confidence: number;
  explanation: string;
}
