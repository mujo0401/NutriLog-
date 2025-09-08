import { Meal, MealItem, NutritionTotals, DailyNutrition, Food, MealType } from '@/types';

/**
 * Calculate nutrition totals for a single meal item
 */
export function calculateItemNutrition(item: MealItem): NutritionTotals {
  if (!item.food) {
    return {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sodium: 0,
      sugar: 0,
    };
  }

  const { food, quantity } = item;
  
  // Convert quantity to grams for calculation
  const gramsConsumed = convertToGrams(quantity, item.unit, food);
  const multiplier = gramsConsumed / 100; // Per 100g values

  return {
    calories: Math.round(food.caloriesPer100g * multiplier),
    protein: Math.round(food.proteinPer100g * multiplier * 10) / 10,
    carbs: Math.round(food.carbsPer100g * multiplier * 10) / 10,
    fat: Math.round(food.fatPer100g * multiplier * 10) / 10,
    fiber: Math.round(food.fiberPer100g * multiplier * 10) / 10,
    sodium: Math.round(food.sodiumPer100g * multiplier),
    sugar: Math.round(food.sugarPer100g * multiplier * 10) / 10,
  };
}

/**
 * Calculate nutrition totals for a complete meal
 */
export function calculateMealNutrition(meal: Meal): NutritionTotals {
  return meal.items.reduce(
    (totals, item) => {
      const itemNutrition = calculateItemNutrition(item);
      return {
        calories: totals.calories + itemNutrition.calories,
        protein: Math.round((totals.protein + itemNutrition.protein) * 10) / 10,
        carbs: Math.round((totals.carbs + itemNutrition.carbs) * 10) / 10,
        fat: Math.round((totals.fat + itemNutrition.fat) * 10) / 10,
        fiber: Math.round((totals.fiber + itemNutrition.fiber) * 10) / 10,
        sodium: totals.sodium + itemNutrition.sodium,
        sugar: Math.round((totals.sugar + itemNutrition.sugar) * 10) / 10,
      };
    },
    {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sodium: 0,
      sugar: 0,
    }
  );
}

/**
 * Calculate daily nutrition totals from all meals
 */
export function calculateDailyTotals(meals: Meal[], date: string): DailyNutrition {
  const mealsByType = {
    breakfast: meals.filter(m => m.mealType === 'breakfast'),
    lunch: meals.filter(m => m.mealType === 'lunch'),
    dinner: meals.filter(m => m.mealType === 'dinner'),
    snack: meals.filter(m => m.mealType === 'snack'),
  };

  const mealTotals = {
    breakfast: calculateMealsTotals(mealsByType.breakfast),
    lunch: calculateMealsTotals(mealsByType.lunch),
    dinner: calculateMealsTotals(mealsByType.dinner),
    snack: calculateMealsTotals(mealsByType.snack),
  };

  const dailyTotals = Object.values(mealTotals).reduce(
    (totals, mealTotal) => ({
      calories: totals.calories + mealTotal.calories,
      protein: Math.round((totals.protein + mealTotal.protein) * 10) / 10,
      carbs: Math.round((totals.carbs + mealTotal.carbs) * 10) / 10,
      fat: Math.round((totals.fat + mealTotal.fat) * 10) / 10,
      fiber: Math.round((totals.fiber + mealTotal.fiber) * 10) / 10,
      sodium: totals.sodium + mealTotal.sodium,
      sugar: Math.round((totals.sugar + mealTotal.sugar) * 10) / 10,
    }),
    {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sodium: 0,
      sugar: 0,
    }
  );

  return {
    date,
    meals: mealTotals,
    ...dailyTotals,
  };
}

/**
 * Calculate totals for multiple meals
 */
function calculateMealsTotals(meals: Meal[]): NutritionTotals {
  return meals.reduce(
    (totals, meal) => {
      const mealNutrition = calculateMealNutrition(meal);
      return {
        calories: totals.calories + mealNutrition.calories,
        protein: Math.round((totals.protein + mealNutrition.protein) * 10) / 10,
        carbs: Math.round((totals.carbs + mealNutrition.carbs) * 10) / 10,
        fat: Math.round((totals.fat + mealNutrition.fat) * 10) / 10,
        fiber: Math.round((totals.fiber + mealNutrition.fiber) * 10) / 10,
        sodium: totals.sodium + mealNutrition.sodium,
        sugar: Math.round((totals.sugar + mealNutrition.sugar) * 10) / 10,
      };
    },
    {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sodium: 0,
      sugar: 0,
    }
  );
}

/**
 * Convert various units to grams
 */
export function convertToGrams(quantity: number, unit: string, food: Food): number {
  const unitLower = unit.toLowerCase();
  
  // Direct gram measurements
  if (unitLower === 'g' || unitLower === 'grams' || unitLower === 'gram') {
    return quantity;
  }
  
  if (unitLower === 'kg' || unitLower === 'kilograms' || unitLower === 'kilogram') {
    return quantity * 1000;
  }
  
  // Ounces
  if (unitLower === 'oz' || unitLower === 'ounce' || unitLower === 'ounces') {
    return quantity * 28.35;
  }
  
  // Pounds
  if (unitLower === 'lb' || unitLower === 'lbs' || unitLower === 'pound' || unitLower === 'pounds') {
    return quantity * 453.592;
  }
  
  // Volume measurements (approximations)
  if (unitLower === 'cup' || unitLower === 'cups') {
    return quantity * 240; // Approximate for liquids
  }
  
  if (unitLower === 'tbsp' || unitLower === 'tablespoon' || unitLower === 'tablespoons') {
    return quantity * 15;
  }
  
  if (unitLower === 'tsp' || unitLower === 'teaspoon' || unitLower === 'teaspoons') {
    return quantity * 5;
  }
  
  if (unitLower === 'ml' || unitLower === 'milliliter' || unitLower === 'milliliters') {
    return quantity; // Approximate for liquids
  }
  
  if (unitLower === 'l' || unitLower === 'liter' || unitLower === 'liters') {
    return quantity * 1000;
  }
  
  // Serving size based
  if (unitLower === 'serving' || unitLower === 'servings') {
    return (quantity * food.servingSizeAmount * convertToGrams(1, food.servingSizeUnit, food));
  }
  
  // Default fallback - assume it's grams
  return quantity;
}

/**
 * Get display name for meal types
 */
export function getMealTypeDisplayName(mealType: MealType): string {
  const names = {
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    dinner: 'Dinner',
    snack: 'Snack',
  };
  return names[mealType] || mealType;
}

/**
 * Calculate percentage of daily goal
 */
export function getGoalPercentage(current: number, goal?: number): number {
  if (!goal || goal === 0) return 0;
  return Math.round((current / goal) * 100);
}

/**
 * Get color based on goal percentage
 */
export function getGoalColor(percentage: number): string {
  if (percentage >= 100) return 'text-accent-600';
  if (percentage >= 80) return 'text-warning-600';
  return 'text-primary-600';
}

/**
 * Format nutrition values for display
 */
export function formatNutritionValue(value: number, unit: string = 'g'): string {
  if (unit === 'mg') {
    return `${Math.round(value)}mg`;
  }
  
  if (unit === 'kcal' || unit === 'cal') {
    return `${Math.round(value)}`;
  }
  
  // Default to grams with 1 decimal place
  return `${value.toFixed(1)}g`;
}
