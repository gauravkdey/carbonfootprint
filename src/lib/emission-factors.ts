// Emission factors in kg CO2e per unit
// Sources: EPA, DEFRA, IPCC guidelines

export interface EmissionFactor {
  id: string;
  category: string;
  subCategory: string;
  label: string;
  factor: number; // kg CO2e per unit
  unit: string;
  description: string;
}

export const EMISSION_FACTORS: EmissionFactor[] = [
  // TRANSPORT (kg CO2e per km)
  {
    id: "transport_car_petrol",
    category: "TRANSPORT",
    subCategory: "car_petrol",
    label: "Car (Petrol)",
    factor: 0.192,
    unit: "km",
    description: "Average petrol car, ~8L/100km",
  },
  {
    id: "transport_car_diesel",
    category: "TRANSPORT",
    subCategory: "car_diesel",
    label: "Car (Diesel)",
    factor: 0.171,
    unit: "km",
    description: "Average diesel car, ~6L/100km",
  },
  {
    id: "transport_car_electric",
    category: "TRANSPORT",
    subCategory: "car_electric",
    label: "Car (Electric)",
    factor: 0.053,
    unit: "km",
    description: "Average EV with grid electricity",
  },
  {
    id: "transport_car_hybrid",
    category: "TRANSPORT",
    subCategory: "car_hybrid",
    label: "Car (Hybrid)",
    factor: 0.109,
    unit: "km",
    description: "Average hybrid vehicle",
  },
  {
    id: "transport_bus",
    category: "TRANSPORT",
    subCategory: "bus",
    label: "Bus",
    factor: 0.089,
    unit: "km",
    description: "Average public bus per passenger",
  },
  {
    id: "transport_train",
    category: "TRANSPORT",
    subCategory: "train",
    label: "Train",
    factor: 0.041,
    unit: "km",
    description: "Average rail per passenger",
  },
  {
    id: "transport_metro",
    category: "TRANSPORT",
    subCategory: "metro",
    label: "Metro / Subway",
    factor: 0.033,
    unit: "km",
    description: "Urban metro per passenger",
  },
  {
    id: "transport_flight_short",
    category: "TRANSPORT",
    subCategory: "flight_short",
    label: "Flight (Short-haul)",
    factor: 0.255,
    unit: "km",
    description: "Flights under 1500km, economy",
  },
  {
    id: "transport_flight_long",
    category: "TRANSPORT",
    subCategory: "flight_long",
    label: "Flight (Long-haul)",
    factor: 0.195,
    unit: "km",
    description: "Flights over 1500km, economy",
  },
  {
    id: "transport_motorcycle",
    category: "TRANSPORT",
    subCategory: "motorcycle",
    label: "Motorcycle",
    factor: 0.113,
    unit: "km",
    description: "Average motorcycle",
  },
  {
    id: "transport_bicycle",
    category: "TRANSPORT",
    subCategory: "bicycle",
    label: "Bicycle",
    factor: 0.0,
    unit: "km",
    description: "Zero direct emissions",
  },
  {
    id: "transport_walking",
    category: "TRANSPORT",
    subCategory: "walking",
    label: "Walking",
    factor: 0.0,
    unit: "km",
    description: "Zero direct emissions",
  },

  // ENERGY (kg CO2e per unit)
  {
    id: "energy_electricity",
    category: "ENERGY",
    subCategory: "electricity",
    label: "Electricity (Grid)",
    factor: 0.475,
    unit: "kWh",
    description: "World average grid electricity",
  },
  {
    id: "energy_natural_gas",
    category: "ENERGY",
    subCategory: "natural_gas",
    label: "Natural Gas",
    factor: 2.04,
    unit: "m³",
    description: "Natural gas heating",
  },
  {
    id: "energy_heating_oil",
    category: "ENERGY",
    subCategory: "heating_oil",
    label: "Heating Oil",
    factor: 2.96,
    unit: "liter",
    description: "Home heating oil",
  },
  {
    id: "energy_lpg",
    category: "ENERGY",
    subCategory: "lpg",
    label: "LPG / Propane",
    factor: 1.56,
    unit: "liter",
    description: "Liquefied petroleum gas",
  },
  {
    id: "energy_solar",
    category: "ENERGY",
    subCategory: "solar",
    label: "Solar Energy",
    factor: 0.02,
    unit: "kWh",
    description: "Lifecycle emissions from solar PV",
  },
  {
    id: "energy_coal",
    category: "ENERGY",
    subCategory: "coal",
    label: "Coal",
    factor: 2.86,
    unit: "kg",
    description: "Coal for heating",
  },

  // FOOD (kg CO2e per kg of food)
  {
    id: "food_beef",
    category: "FOOD",
    subCategory: "beef",
    label: "Beef",
    factor: 27.0,
    unit: "kg",
    description: "Per kg of beef consumed",
  },
  {
    id: "food_lamb",
    category: "FOOD",
    subCategory: "lamb",
    label: "Lamb",
    factor: 39.2,
    unit: "kg",
    description: "Per kg of lamb consumed",
  },
  {
    id: "food_pork",
    category: "FOOD",
    subCategory: "pork",
    label: "Pork",
    factor: 12.1,
    unit: "kg",
    description: "Per kg of pork consumed",
  },
  {
    id: "food_poultry",
    category: "FOOD",
    subCategory: "poultry",
    label: "Poultry",
    factor: 6.9,
    unit: "kg",
    description: "Per kg of chicken/turkey",
  },
  {
    id: "food_fish",
    category: "FOOD",
    subCategory: "fish",
    label: "Fish",
    factor: 6.1,
    unit: "kg",
    description: "Average fish and seafood",
  },
  {
    id: "food_dairy",
    category: "FOOD",
    subCategory: "dairy",
    label: "Dairy Products",
    factor: 3.2,
    unit: "kg",
    description: "Milk, cheese, yogurt average",
  },
  {
    id: "food_eggs",
    category: "FOOD",
    subCategory: "eggs",
    label: "Eggs",
    factor: 4.8,
    unit: "kg",
    description: "Per kg of eggs",
  },
  {
    id: "food_vegetables",
    category: "FOOD",
    subCategory: "vegetables",
    label: "Vegetables",
    factor: 2.0,
    unit: "kg",
    description: "Average vegetables",
  },
  {
    id: "food_fruits",
    category: "FOOD",
    subCategory: "fruits",
    label: "Fruits",
    factor: 1.1,
    unit: "kg",
    description: "Average fruits",
  },
  {
    id: "food_grains",
    category: "FOOD",
    subCategory: "grains",
    label: "Grains & Cereals",
    factor: 1.4,
    unit: "kg",
    description: "Rice, wheat, oats",
  },
  {
    id: "food_plant_milk",
    category: "FOOD",
    subCategory: "plant_milk",
    label: "Plant-based Milk",
    factor: 0.9,
    unit: "liter",
    description: "Oat, soy, almond milk",
  },

  // WASTE (kg CO2e per kg)
  {
    id: "waste_landfill",
    category: "WASTE",
    subCategory: "landfill",
    label: "Landfill Waste",
    factor: 0.587,
    unit: "kg",
    description: "Mixed waste to landfill",
  },
  {
    id: "waste_recycling",
    category: "WASTE",
    subCategory: "recycling",
    label: "Recycling",
    factor: 0.021,
    unit: "kg",
    description: "Mixed recyclables",
  },
  {
    id: "waste_composting",
    category: "WASTE",
    subCategory: "composting",
    label: "Composting",
    factor: 0.01,
    unit: "kg",
    description: "Organic waste composted",
  },
  {
    id: "waste_incineration",
    category: "WASTE",
    subCategory: "incineration",
    label: "Incineration",
    factor: 0.330,
    unit: "kg",
    description: "Waste-to-energy incineration",
  },
  {
    id: "waste_plastic",
    category: "WASTE",
    subCategory: "plastic",
    label: "Plastic Waste",
    factor: 1.43,
    unit: "kg",
    description: "Non-recycled plastic waste",
  },
  {
    id: "waste_paper",
    category: "WASTE",
    subCategory: "paper",
    label: "Paper Waste",
    factor: 0.469,
    unit: "kg",
    description: "Paper and cardboard to landfill",
  },
];

export function getFactorsByCategory(category: string): EmissionFactor[] {
  return EMISSION_FACTORS.filter((f) => f.category === category);
}

export function getFactorById(id: string): EmissionFactor | undefined {
  return EMISSION_FACTORS.find((f) => f.id === id);
}

export function getFactorBySubCategory(
  category: string,
  subCategory: string
): EmissionFactor | undefined {
  return EMISSION_FACTORS.find(
    (f) => f.category === category && f.subCategory === subCategory
  );
}

export function calculateEmission(
  category: string,
  subCategory: string,
  value: number
): { emission: number; unit: string } {
  const factor = getFactorBySubCategory(category, subCategory);
  if (!factor) {
    throw new Error(
      `No emission factor found for ${category}/${subCategory}`
    );
  }
  return {
    emission: parseFloat((value * factor.factor).toFixed(3)),
    unit: factor.unit,
  };
}

export function getAllCategories(): string[] {
  return [...new Set(EMISSION_FACTORS.map((f) => f.category))];
}
