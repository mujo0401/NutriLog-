import { apiClient } from './apiClient.ts';
import { 
  Food, 
  FoodSearchParams, 
  CreateFoodRequest 
} from '../types/food';
import { ApiResponse } from '../types/api';

// Define the actual backend response structure for food search
interface FoodSearchBackendResponse {
  success: boolean;
  data: Food[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export const foodService = {
  /**
   * Search for foods
   */
  async searchFoods(params: FoodSearchParams): Promise<FoodSearchBackendResponse> {
    const response = await apiClient.get('/foods/search', { params });
    return response.data;
  },

  /**
   * Get food by ID
   */
  async getFoodById(id: string): Promise<ApiResponse<Food>> {
    const response = await apiClient.get(`/foods/${id}`);
    return response.data;
  },

  /**
   * Create a new custom food
   */
  async createFood(food: CreateFoodRequest): Promise<ApiResponse<Food>> {
    const response = await apiClient.post('/foods', food);
    return response.data;
  },

  /**
   * Update a custom food
   */
  async updateFood(id: string, food: Partial<CreateFoodRequest>): Promise<ApiResponse<Food>> {
    const response = await apiClient.put(`/foods/${id}`, food);
    return response.data;
  },

  /**
   * Delete a custom food
   */
  async deleteFood(id: string): Promise<ApiResponse<void>> {
    const response = await apiClient.delete(`/foods/${id}`);
    return response.data;
  }
};
