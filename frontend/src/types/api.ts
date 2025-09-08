export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
  details?: any;
}

export interface ApiError {
  error: string;
  message?: string;
  details?: any;
  timestamp?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface NutritionSummary {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sodium: number;
  sugar: number;
}

export interface DailyAnalytics {
  date: string;
  totalNutrition: NutritionSummary;
  goals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  progress: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  mealBreakdown: {
    id: string;
    type: string;
    itemCount: number;
    nutrition: NutritionSummary;
  }[];
}
