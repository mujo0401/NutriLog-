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
  barcode?: string;
  isVerified: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
  source?: 'local' | 'usda' | 'openfoodfacts';
}

export interface FoodSearchParams {
  query: string;
  page?: number;
  limit?: number;
}

export interface FoodSearchResponse {
  success: boolean;
  data: Food[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface CreateFoodRequest {
  name: string;
  brand?: string;
  servingSizeAmount: number;
  servingSizeUnit: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  fiberPer100g?: number;
  sugarPer100g?: number;
  sodiumPer100g?: number;
  barcode?: string;
}
