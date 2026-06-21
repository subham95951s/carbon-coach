import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const seedFactors = [
  { region: 'global', category: 'transport', key: 'car_km', unit: 'kgCO2e/km', factor: 0.21, version: 1, assumptions: 'Average petrol car' },
  { region: 'global', category: 'transport', key: 'bus_km', unit: 'kgCO2e/km', factor: 0.1, version: 1, assumptions: 'Average city bus per rider' },
  { region: 'global', category: 'transport', key: 'train_km', unit: 'kgCO2e/km', factor: 0.05, version: 1, assumptions: 'Average electric rail' },
  { region: 'global', category: 'food', key: 'high_meat_month', unit: 'kgCO2e/month', factor: 260, version: 1, assumptions: 'Frequent red meat diet' },
  { region: 'global', category: 'food', key: 'medium_meat_month', unit: 'kgCO2e/month', factor: 190, version: 1, assumptions: 'Mixed diet' },
  { region: 'global', category: 'food', key: 'low_meat_month', unit: 'kgCO2e/month', factor: 140, version: 1, assumptions: 'Low meat diet' },
  { region: 'global', category: 'food', key: 'vegetarian_month', unit: 'kgCO2e/month', factor: 110, version: 1, assumptions: 'Vegetarian diet' },
  { region: 'global', category: 'food', key: 'vegan_month', unit: 'kgCO2e/month', factor: 90, version: 1, assumptions: 'Vegan diet' },
  { region: 'global', category: 'home', key: 'high_month', unit: 'kgCO2e/month', factor: 240, version: 1, assumptions: 'High household energy usage' },
  { region: 'global', category: 'home', key: 'medium_month', unit: 'kgCO2e/month', factor: 160, version: 1, assumptions: 'Average household energy usage' },
  { region: 'global', category: 'home', key: 'low_month', unit: 'kgCO2e/month', factor: 110, version: 1, assumptions: 'Efficient household energy usage' },
  { region: 'global', category: 'home', key: 'renewable_month', unit: 'kgCO2e/month', factor: 70, version: 1, assumptions: 'Mostly renewable electricity' },
  { region: 'global', category: 'flights', key: 'per_flight', unit: 'kgCO2e/flight', factor: 250, version: 1, assumptions: 'Mixed short-haul flights' },
  { region: 'global', category: 'shopping', key: 'high_month', unit: 'kgCO2e/month', factor: 130, version: 1, assumptions: 'Frequent non-essential purchases' },
  { region: 'global', category: 'shopping', key: 'medium_month', unit: 'kgCO2e/month', factor: 80, version: 1, assumptions: 'Average shopping frequency' },
  { region: 'global', category: 'shopping', key: 'low_month', unit: 'kgCO2e/month', factor: 45, version: 1, assumptions: 'Minimal discretionary shopping' }
];

async function main() {
  for (const factor of seedFactors) {
    await prisma.emissionFactor.upsert({
      where: { region_category_key_version: { region: factor.region, category: factor.category, key: factor.key, version: factor.version } },
      update: factor,
      create: factor
    });
  }
}

main().finally(async () => prisma.$disconnect());
