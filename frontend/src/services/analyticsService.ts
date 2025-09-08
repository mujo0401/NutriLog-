import { apiClient } from './apiClient';
import { ApiResponse } from '../types/api';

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
  summary: NutritionSummary;
  goals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  mealCount: number;
}

export interface WeeklyTrend {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface TopFood {
  name: string;
  brand?: string;
  frequency: number;
  totalCalories: number;
}

export interface AnalyticsResponse {
  success: boolean;
  data: {
    daily: DailyAnalytics;
    weeklyTrend: WeeklyTrend[];
    topFoods: TopFood[];
  };
}

export const analyticsService = {
  async getDailyAnalytics(date: string): Promise<ApiResponse<DailyAnalytics>> {
    const response = await apiClient.get(`/analytics/daily?date=${date}`);
    return {
      success: response.data.success,
      data: response.data.data,
      message: response.data.success ? 'Daily analytics retrieved successfully' : 'Failed to get daily analytics'
    };
  },

  async getWeeklyTrend(startDate: string, endDate: string): Promise<ApiResponse<WeeklyTrend[]>> {
    const response = await apiClient.get(`/analytics/weekly?startDate=${startDate}&endDate=${endDate}`);
    return {
      success: response.data.success,
      data: response.data.data,
      message: response.data.success ? 'Weekly trend retrieved successfully' : 'Failed to get weekly trend'
    };
  },

  async getMonthlyTrend(year: number, month: number): Promise<ApiResponse<WeeklyTrend[]>> {
    const response = await apiClient.get(`/analytics/monthly?year=${year}&month=${month}`);
    return {
      success: response.data.success,
      data: response.data.data,
      message: response.data.success ? 'Monthly trend retrieved successfully' : 'Failed to get monthly trend'
    };
  },

  async getTopFoods(params: {
    startDate?: string;
    endDate?: string;
    limit?: number;
  } = {}): Promise<ApiResponse<TopFood[]>> {
    const searchParams = new URLSearchParams();
    
    if (params.startDate) searchParams.set('startDate', params.startDate);
    if (params.endDate) searchParams.set('endDate', params.endDate);
    if (params.limit) searchParams.set('limit', params.limit.toString());

    const response = await apiClient.get(`/analytics/top-foods?${searchParams}`);
    return {
      success: response.data.success,
      data: response.data.data,
      message: response.data.success ? 'Top foods retrieved successfully' : 'Failed to get top foods'
    };
  },

  async getNutritionGoals(): Promise<ApiResponse<{
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }>> {
    const response = await apiClient.get('/analytics/goals');
    return {
      success: response.data.success,
      data: response.data.data,
      message: response.data.success ? 'Nutrition goals retrieved successfully' : 'Failed to get nutrition goals'
    };
  },

  async updateNutritionGoals(goals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }): Promise<ApiResponse<{
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  }>> {
    const response = await apiClient.put('/analytics/goals', goals);
    return {
      success: response.data.success,
      data: response.data.data,
      message: response.data.success ? 'Nutrition goals updated successfully' : 'Failed to update nutrition goals'
    };
  }
};
