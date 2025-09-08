import { Food } from './food';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealItem {
  id: string;
  mealId: string;
  foodId: string;
  food: Food;
  quantity: number;
  unit: string;
  caloriesConsumed: number;
  proteinConsumed: number;
  carbsConsumed: number;
  fatConsumed: number;
  fiberConsumed: number;
  sodiumConsumed: number;
  sugarConsumed: number;
  createdAt: string;
}

export interface Meal {
  id: string;
  userId: string;
  mealType: MealType;
  date: string;
  name?: string;
  items: MealItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateMealRequest {
  date: string;
  type: MealType;
  items: {
    foodId: string;
    quantity: number;
    unit: string;
  }[];
}

export interface UpdateMealRequest {
  date?: string;
  type?: MealType;
  items?: {
    foodId: string;
    quantity: number;
    unit: string;
  }[];
}

export interface MealSummary {
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalFiber: number;
  totalSodium: number;
  totalSugar: number;
  itemCount: number;
}
