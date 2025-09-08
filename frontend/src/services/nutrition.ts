import { apiService } from './api';
import {
  User,
  Food,
  Meal,
  LoginForm,
  RegisterForm,
  MealForm,
  UserGoalsForm,
  FoodSearchParams,
  MealSearchParams,
  DailyNutrition,
  NutritionTrend,
  WeeklyStats,
  AuthTokens,
} from '@/types';

// Authentication API
export const authApi = {
  async login(data: LoginForm): Promise<{ user: User; tokens: AuthTokens }> {
    return apiService.post('/auth/login', data);
  },

  async register(data: RegisterForm): Promise<{ user: User; tokens: AuthTokens }> {
    return apiService.post('/auth/register', data);
  },

  async getCurrentUser(): Promise<User> {
    return apiService.get('/auth/me');
  },

  async updateProfile(data: Partial<User>): Promise<User> {
    return apiService.put('/auth/profile', data);
  },

  async updateGoals(data: UserGoalsForm): Promise<User> {
    return apiService.put('/auth/goals', data);
  },

  async logout(): Promise<void> {
    return apiService.post('/auth/logout');
  },
};

// Food Database API
export const foodApi = {
  async searchFoods(params: FoodSearchParams): Promise<Food[]> {
    const queryParams = new URLSearchParams({
      q: params.query,
      limit: (params.limit || 20).toString(),
      page: (params.page || 1).toString(),
      ...(params.dataType && { dataType: params.dataType }),
    });

    return apiService.get(`/foods/search?${queryParams}`);
  },

  async searchUSDAFoods(query: string, limit: number = 20): Promise<Food[]> {
    return apiService.get(`/foods/usda/search?q=${encodeURIComponent(query)}&limit=${limit}`);
  },

  async getFoodById(id: string): Promise<Food> {
    return apiService.get(`/foods/${id}`);
  },

  async createCustomFood(data: Omit<Food, 'id' | 'createdAt' | 'updatedAt'>): Promise<Food> {
    return apiService.post('/foods', data);
  },

  async updateFood(id: string, data: Partial<Food>): Promise<Food> {
    return apiService.put(`/foods/${id}`, data);
  },

  async deleteFood(id: string): Promise<void> {
    return apiService.delete(`/foods/${id}`);
  },

  async getFavoriteFoods(): Promise<Food[]> {
    return apiService.get('/foods/favorites');
  },

  async addToFavorites(foodId: string): Promise<void> {
    return apiService.post(`/foods/${foodId}/favorite`);
  },

  async removeFromFavorites(foodId: string): Promise<void> {
    return apiService.delete(`/foods/${foodId}/favorite`);
  },

  async searchByBarcode(barcode: string): Promise<Food | null> {
    return apiService.get(`/foods/barcode/${barcode}`);
  },
};

// Meal Management API
export const mealApi = {
  async getMeals(params: MealSearchParams): Promise<Meal[]> {
    const queryParams = new URLSearchParams({
      ...(params.date && { date: params.date }),
      ...(params.startDate && { startDate: params.startDate }),
      ...(params.endDate && { endDate: params.endDate }),
      ...(params.mealType && { mealType: params.mealType }),
    });

    return apiService.get(`/meals?${queryParams}`);
  },

  async getMealById(id: string): Promise<Meal> {
    return apiService.get(`/meals/${id}`);
  },

  async createMeal(data: MealForm): Promise<Meal> {
    return apiService.post('/meals', data);
  },

  async updateMeal(id: string, data: Partial<MealForm>): Promise<Meal> {
    return apiService.put(`/meals/${id}`, data);
  },

  async deleteMeal(id: string): Promise<void> {
    return apiService.delete(`/meals/${id}`);
  },

  async duplicateMeal(id: string, date?: string): Promise<Meal> {
    return apiService.post(`/meals/${id}/duplicate`, { date });
  },

  async getRecentMeals(limit: number = 10): Promise<Meal[]> {
    return apiService.get(`/meals/recent?limit=${limit}`);
  },
};

// Nutrition Tracking API
export const nutritionApi = {
  async getDailyNutrition(date: string): Promise<DailyNutrition> {
    return apiService.get(`/nutrition/daily/${date}`);
  },

  async getNutritionTrends(period: 'week' | 'month' | 'year', startDate?: string): Promise<NutritionTrend[]> {
    const queryParams = new URLSearchParams({ period });
    if (startDate) {
      queryParams.append('startDate', startDate);
    }
    
    return apiService.get(`/nutrition/trends?${queryParams}`);
  },

  async getWeeklyStats(weekStart: string): Promise<WeeklyStats> {
    return apiService.get(`/nutrition/weekly?start=${weekStart}`);
  },

  async getMonthlyStats(month: string): Promise<any> {
    return apiService.get(`/nutrition/monthly?month=${month}`);
  },

  async exportNutritionData(startDate: string, endDate: string, format: 'csv' | 'json' = 'csv'): Promise<Blob> {
    const response = await apiService.get(
      `/nutrition/export?startDate=${startDate}&endDate=${endDate}&format=${format}`,
      { responseType: 'blob' }
    );
    return response;
  },
};

// Recipe API (for future implementation)
export const recipeApi = {
  async getRecipes(): Promise<any[]> {
    return apiService.get('/recipes');
  },

  async createRecipe(data: any): Promise<any> {
    return apiService.post('/recipes', data);
  },

  async updateRecipe(id: string, data: any): Promise<any> {
    return apiService.put(`/recipes/${id}`, data);
  },

  async deleteRecipe(id: string): Promise<void> {
    return apiService.delete(`/recipes/${id}`);
  },
};

// Utility functions for API calls
export const apiUtils = {
  buildQueryString(params: Record<string, any>): string {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value.toString());
      }
    });
    
    return searchParams.toString();
  },

  handleApiError(error: any): string {
    if (error?.message) {
      return error.message;
    }
    
    if (typeof error === 'string') {
      return error;
    }
    
    return 'An unexpected error occurred';
  },
  
  formatDateForAPI(date: Date): string {
    return date.toISOString().split('T')[0];
  },
};
