export interface Store {
  id: string;
  name: string;
  location: {
    lat: number;
    lng: number;
  };
}

export interface Nutrition {
  id: string;
  name: string;
  energy: number; // kcal/100g
  protein: number; // g/100g
  fat: number; // g/100g
  carbs: number; // g/100g
  fiber: number; // g/100g
  iron: number; // mg/100g
  calcium: number; // mg/100g
  vitamin_c: number; // mg/100g
}

export interface Item {
  id: string;
  store_id: string;
  nutrition_id: string;
  name: string;
  price: number;
  unit: string;
  amount_g?: number; // Estimated amount in grams if applicable
  category: string;
  flyer_date: string;
}

export interface Training {
  id: string;
  name: string;
  mets: number;
  description: string;
  nutrient_burn_factor: {
    energy: number;
    protein: number;
    iron: number;
    calcium: number;
  };
}

export interface UserProfile {
  weight_kg: number;
  family_size: number;
  budget_per_meal: number;
  cooking_time_limit_min: number;
  address?: string; // New: User Address
  route_mode: 'single_store' | 'price_priority'; // New: Route Mode
  training?: {
    training_id: string;
    duration_min?: number;
    distance_km?: number;
  };
}

export interface DailyTarget {
  energy: number;
  protein: number;
  fat: number;
  carbs: number;
  iron: number;
  calcium: number;
  vitamin_c: number;
}
