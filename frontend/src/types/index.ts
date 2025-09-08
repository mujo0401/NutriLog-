export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  dailyCalorieGoal?: number;
  dailyProteinGoal?: number;
  dailyCarbGoal?: number;
  dailyFatGoal?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Food {
  id: string;
  fdcId?: string;
  name: string;
  brand?: string;
  servingSizeAmount: number;
  servingSizeUnit: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  fiberPer100g: number;
  sodiumPer100g: number;
  sugarPer100g: number;
  createdAt: string;
  updatedAt: string;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealItem {
  id: string;
  mealId: string;
  foodId: string;
  food?: Food;
  quantity: number;
  unit: string;
  packageSize?: number;
  packageUnit?: string;
  createdAt: string;
}

export interface Meal {
  id: string;
  userId: string;
  mealType: MealType;
  date: string;
  items: MealItem[];
  createdAt: string;
  updatedAt: string;
}

export interface NutritionTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sodium: number;
  sugar: number;
}

export interface DailyNutrition extends NutritionTotals {
  date: string;
  meals: {
    breakfast: NutritionTotals;
    lunch: NutritionTotals;
    dinner: NutritionTotals;
    snack: NutritionTotals;
  };
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface ApiResponse<T = any> {
  data: T;
  success: boolean;
  message?: string;
}

export interface ApiError {
  error: string;
  message: string;
  details?: any[];
  timestamp: string;
}

// USDA API Types
export interface USDAFood {
  fdcId: number;
  description: string;
  brandName?: string;
  foodNutrients: USDANutrient[];
  servingSize?: number;
  servingSizeUnit?: string;
}

export interface USDANutrient {
  nutrientId: number;
  nutrientName: string;
  unitName: string;
  value: number;
}

// Search and Filter Types
export interface FoodSearchParams {
  query: string;
  limit?: number;
  page?: number;
  dataType?: 'Branded' | 'SR Legacy' | 'Foundation' | 'Survey';
}

export interface MealSearchParams {
  userId: string;
  date?: string;
  startDate?: string;
  endDate?: string;
  mealType?: MealType;
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
  firstName?: string;
  lastName?: string;
}

export interface MealForm {
  mealType: MealType;
  date: string;
  items: {
    foodId: string;
    quantity: number;
    unit: string;
    packageSize?: number;
    packageUnit?: string;
  }[];
}

export interface UserGoalsForm {
  dailyCalorieGoal?: number;
  dailyProteinGoal?: number;
  dailyCarbGoal?: number;
  dailyFatGoal?: number;
}

// Chart and Analytics Types
export interface NutritionTrend {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface WeeklyStats {
  weekStart: string;
  weekEnd: string;
  averageCalories: number;
  totalMeals: number;
  daysLogged: number;
  trends: NutritionTrend[];
}

// Component Props Types
export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
}
