import { apiClient } from './apiClient';
import { ApiResponse } from '../types/api';
import { Meal, MealItem, MealType } from '../types/meal';

export interface CreateMealRequest {
  type: MealType;
  date: string;
  name?: string;
  items: Array<{
    foodId: string;
    quantity: number;
    unit: string;
  }>;
}

export interface MealResponse {
  success: boolean;
  data: Meal;
}

export interface MealsListResponse {
  success: boolean;
  data: Meal[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export const mealService = {
  async createMeal(mealData: CreateMealRequest): Promise<ApiResponse<Meal>> {
    const response = await apiClient.post('/meals', mealData);
    return {
      success: response.data.success,
      data: response.data.data,
      message: response.data.success ? 'Meal created successfully' : 'Failed to create meal'
    };
  },

  async getMeal(id: string): Promise<ApiResponse<Meal>> {
    const response = await apiClient.get(`/meals/${id}`);
    return {
      success: response.data.success,
      data: response.data.data,
      message: response.data.success ? 'Meal retrieved successfully' : 'Failed to get meal'
    };
  },

  async getMeals(params: {
    startDate?: string;
    endDate?: string;
    mealType?: MealType;
    page?: number;
    limit?: number;
  } = {}): Promise<ApiResponse<MealsListResponse>> {
    const searchParams = new URLSearchParams();
    
    if (params.startDate) searchParams.set('startDate', params.startDate);
    if (params.endDate) searchParams.set('endDate', params.endDate);
    if (params.mealType) searchParams.set('mealType', params.mealType);
    if (params.page) searchParams.set('page', params.page.toString());
    if (params.limit) searchParams.set('limit', params.limit.toString());

    const response = await apiClient.get(`/meals?${searchParams}`);
    return {
      success: response.data.success,
      data: response.data,
      message: response.data.success ? 'Meals retrieved successfully' : 'Failed to get meals'
    };
  },

  async updateMeal(id: string, mealData: Partial<CreateMealRequest>): Promise<ApiResponse<Meal>> {
    const response = await apiClient.put(`/meals/${id}`, mealData);
    return {
      success: response.data.success,
      data: response.data.data,
      message: response.data.success ? 'Meal updated successfully' : 'Failed to update meal'
    };
  },

  async deleteMeal(id: string): Promise<ApiResponse<void>> {
    const response = await apiClient.delete(`/meals/${id}`);
    return {
      success: response.data.success,
      data: undefined,
      message: response.data.success ? 'Meal deleted successfully' : 'Failed to delete meal'
    };
  },

  async addMealItem(mealId: string, item: { foodId: string; quantity: number }): Promise<ApiResponse<MealItem>> {
    const response = await apiClient.post(`/meals/${mealId}/items`, item);
    return {
      success: response.data.success,
      data: response.data.data,
      message: response.data.success ? 'Item added to meal successfully' : 'Failed to add item to meal'
    };
  },

  async updateMealItem(mealId: string, itemId: string, quantity: number): Promise<ApiResponse<MealItem>> {
    const response = await apiClient.put(
      `/meals/${mealId}/items/${itemId}`,
      { quantity }
    );
    return {
      success: response.data.success,
      data: response.data.data,
      message: response.data.success ? 'Meal item updated successfully' : 'Failed to update meal item'
    };
  },

  async removeMealItem(mealId: string, itemId: string): Promise<ApiResponse<void>> {
    const response = await apiClient.delete(`/meals/${mealId}/items/${itemId}`);
    return {
      success: response.data.success,
      data: undefined,
      message: response.data.success ? 'Item removed from meal successfully' : 'Failed to remove item from meal'
    };
  }
};
