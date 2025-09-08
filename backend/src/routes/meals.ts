// Meal API routes - CRUD operations for meals and meal items
import express from 'express';
import { z } from 'zod';
import axios from 'axios';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = express.Router();
const prisma = new PrismaClient();

// Helper function to calculate nutrition for a meal item
async function calculateNutrition(foodId: string, quantity: number, unit: string) {
  let food;
  
  // Check if it's a local database ID (CUID format)
  if (!foodId.startsWith('usda_') && !foodId.startsWith('off_')) {
    food = await prisma.food.findUnique({
      where: { id: foodId }
    });
  }
  
  // If not found locally, try external APIs
  if (!food) {
    if (foodId.startsWith('usda_')) {
      food = await getUSDAFoodDetails(foodId.replace('usda_', ''));
    } else if (foodId.startsWith('off_')) {
      food = await getOpenFoodFactsDetails(foodId.replace('off_', ''));
    }
  }

  if (!food) {
    throw new Error('Food not found');
  }

  // Convert quantity to per 100g basis for calculation
  const multiplier = quantity / 100;

  return {
    caloriesConsumed: food.caloriesPer100g * multiplier,
    proteinConsumed: food.proteinPer100g * multiplier,
    carbsConsumed: food.carbsPer100g * multiplier,
    fatConsumed: food.fatPer100g * multiplier,
    fiberConsumed: food.fiberPer100g * multiplier,
    sodiumConsumed: food.sodiumPer100g * multiplier,
    sugarConsumed: food.sugarPer100g * multiplier
  };
}

// Get detailed USDA food info
async function getUSDAFoodDetails(fdcId: string) {
  if (!process.env.USDA_API_KEY) {
    return null;
  }

  try {
    const response = await axios.get(`https://api.nal.usda.gov/fdc/v1/food/${fdcId}`, {
      params: {
        api_key: process.env.USDA_API_KEY
      },
      timeout: 5000
    });

    const food = response.data;
    return {
      id: `usda_${food.fdcId}`,
      name: food.description,
      brand: food.brandOwner || food.brandName,
      caloriesPer100g: food.foodNutrients?.find((n: any) => n.nutrient.id === 1008)?.amount || 0,
      proteinPer100g: food.foodNutrients?.find((n: any) => n.nutrient.id === 1003)?.amount || 0,
      carbsPer100g: food.foodNutrients?.find((n: any) => n.nutrient.id === 1005)?.amount || 0,
      fatPer100g: food.foodNutrients?.find((n: any) => n.nutrient.id === 1004)?.amount || 0,
      fiberPer100g: food.foodNutrients?.find((n: any) => n.nutrient.id === 1079)?.amount || 0,
      sugarPer100g: food.foodNutrients?.find((n: any) => n.nutrient.id === 2000)?.amount || 0,
      sodiumPer100g: food.foodNutrients?.find((n: any) => n.nutrient.id === 1093)?.amount || 0,
      servingSizeAmount: 100,
      servingSizeUnit: 'g',
      source: 'usda'
    };
  } catch (error) {
    console.error('USDA detail API error:', error);
    return null;
  }
}

// Get detailed Open Food Facts info
async function getOpenFoodFactsDetails(barcode: string) {
  try {
    const response = await axios.get(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`, {
      timeout: 5000
    });

    if (response.data.status !== 1) {
      return null;
    }

    const product = response.data.product;
    return {
      id: `off_${barcode}`,
      name: product.product_name,
      brand: product.brands,
      caloriesPer100g: product.nutriments?.['energy-kcal_100g'] || 0,
      proteinPer100g: product.nutriments?.proteins_100g || 0,
      carbsPer100g: product.nutriments?.carbohydrates_100g || 0,
      fatPer100g: product.nutriments?.fat_100g || 0,
      fiberPer100g: product.nutriments?.fiber_100g || 0,
      sugarPer100g: product.nutriments?.sugars_100g || 0,
      sodiumPer100g: product.nutriments?.sodium_100g || 0,
      servingSizeAmount: 100,
      servingSizeUnit: 'g',
      barcode: product.code,
      source: 'openfoodfacts'
    };
  } catch (error) {
    console.error('Open Food Facts detail API error:', error);
    return null;
  }
}

// Validation schemas
const mealItemSchema = z.object({
  foodId: z.string(),
  quantity: z.number().positive(),
  unit: z.string().min(1).max(50)
});

const createMealSchema = z.object({
  date: z.string().datetime(),
  type: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  items: z.array(mealItemSchema).min(1)
});

const updateMealSchema = z.object({
  date: z.string().datetime().optional(),
  type: z.enum(['breakfast', 'lunch', 'dinner', 'snack']).optional(),
  items: z.array(mealItemSchema).optional()
});

// Get meals for a specific date range
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { startDate, endDate, type } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const whereClause: any = {
      userId: userId
    };

    // Add date filtering
    if (startDate || endDate) {
      whereClause.date = {};
      if (startDate) {
        whereClause.date.gte = new Date(startDate as string);
      }
      if (endDate) {
        whereClause.date.lte = new Date(endDate as string);
      }
    }

    // Add meal type filtering
    if (type) {
      whereClause.type = type;
    }

    const meals = await prisma.meal.findMany({
      where: whereClause,
      include: {
        items: {
          include: {
            food: true
          }
        }
      },
      orderBy: [
        { date: 'desc' },
        { mealType: 'asc' }
      ]
    });

    res.json({
      success: true,
      data: meals
    });

  } catch (error) {
    console.error('Get meals error:', error);
    res.status(500).json({ 
      error: 'Failed to get meals',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Get a specific meal by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const meal = await prisma.meal.findFirst({
      where: {
        id: id,
        userId: userId
      },
      include: {
        items: {
          include: {
            food: true
          }
        }
      }
    });

    if (!meal) {
      return res.status(404).json({ error: 'Meal not found' });
    }

    res.json({
      success: true,
      data: meal
    });

  } catch (error) {
    console.error('Get meal error:', error);
    res.status(500).json({ 
      error: 'Failed to get meal',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Create a new meal
router.post('/', 
  authenticate, 
  validate({ body: createMealSchema }), 
  async (req, res) => {
    try {
      const userId = req.user?.id;
      const { date, type, items } = req.body;

      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const meal = await prisma.meal.create({
        data: {
          userId: userId,
          date: new Date(date),
          mealType: type,
          items: {
            create: await Promise.all(items.map(async (item: any) => {
              const nutrition = await calculateNutrition(item.foodId, item.quantity, item.unit);
              return {
                foodId: item.foodId,
                quantity: item.quantity,
                unit: item.unit,
                ...nutrition
              };
            }))
          }
        },
        include: {
          items: {
            include: {
              food: true
            }
          }
        }
      });

      res.status(201).json({
        success: true,
        data: meal,
        message: 'Meal created successfully'
      });

    } catch (error) {
      console.error('Create meal error:', error);
      res.status(500).json({ 
        error: 'Failed to create meal',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }
);

// Update a meal
router.put('/:id', 
  authenticate, 
  validate({ body: updateMealSchema }), 
  async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      const { date, type, items } = req.body;

      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      // Check if user owns this meal
      const existingMeal = await prisma.meal.findFirst({
        where: {
          id: id,
          userId: userId
        }
      });

      if (!existingMeal) {
        return res.status(404).json({ error: 'Meal not found or not authorized' });
      }

      // Update meal
      const updateData: any = {};
      if (date) updateData.date = new Date(date);
      if (type) updateData.mealType = type;

      // If items are provided, replace them
      if (items) {
        // Delete existing items
        await prisma.mealItem.deleteMany({
          where: { mealId: id }
        });

        // Create new items
        updateData.items = {
          create: await Promise.all(items.map(async (item: any) => {
            const nutrition = await calculateNutrition(item.foodId, item.quantity, item.unit);
            return {
              foodId: item.foodId,
              quantity: item.quantity,
              unit: item.unit,
              ...nutrition
            };
          }))
        };
      }

      const meal = await prisma.meal.update({
        where: { id: id },
        data: updateData,
        include: {
          items: {
            include: {
              food: true
            }
          }
        }
      });

      res.json({
        success: true,
        data: meal,
        message: 'Meal updated successfully'
      });

    } catch (error) {
      console.error('Update meal error:', error);
      res.status(500).json({ 
        error: 'Failed to update meal',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }
);

// Delete a meal
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Check if user owns this meal
    const meal = await prisma.meal.findFirst({
      where: {
        id: id,
        userId: userId
      }
    });

    if (!meal) {
      return res.status(404).json({ error: 'Meal not found or not authorized' });
    }

    // Delete meal (this will cascade delete meal items)
    await prisma.meal.delete({
      where: { id: id }
    });

    res.json({
      success: true,
      message: 'Meal deleted successfully'
    });

  } catch (error) {
    console.error('Delete meal error:', error);
    res.status(500).json({ 
      error: 'Failed to delete meal',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Add item to existing meal
router.post('/:id/items', 
  authenticate, 
  validate({ body: mealItemSchema }), 
  async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      const { foodId, quantity, unit } = req.body;

      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      // Check if user owns this meal
      const meal = await prisma.meal.findFirst({
        where: {
          id: id,
          userId: userId
        }
      });

      if (!meal) {
        return res.status(404).json({ error: 'Meal not found or not authorized' });
      }

      const nutrition = await calculateNutrition(foodId, quantity, unit);
      
      const mealItem = await prisma.mealItem.create({
        data: {
          mealId: id,
          foodId: foodId,
          quantity: quantity,
          unit: unit,
          ...nutrition
        },
        include: {
          food: true
        }
      });

      res.status(201).json({
        success: true,
        data: mealItem,
        message: 'Item added to meal successfully'
      });

    } catch (error) {
      console.error('Add meal item error:', error);
      res.status(500).json({ 
        error: 'Failed to add item to meal',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }
);

// Update meal item
router.put('/:mealId/items/:itemId', 
  authenticate, 
  validate({ body: mealItemSchema }), 
  async (req, res) => {
    try {
      const { mealId, itemId } = req.params;
      const userId = req.user?.id;
      const { foodId, quantity, unit } = req.body;

      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      // Check if user owns this meal
      const meal = await prisma.meal.findFirst({
        where: {
          id: mealId,
          userId: userId
        }
      });

      if (!meal) {
        return res.status(404).json({ error: 'Meal not found or not authorized' });
      }

      const nutrition = await calculateNutrition(foodId, quantity, unit);

      const mealItem = await prisma.mealItem.update({
        where: { id: itemId },
        data: {
          foodId: foodId,
          quantity: quantity,
          unit: unit,
          ...nutrition
        },
        include: {
          food: true
        }
      });

      res.json({
        success: true,
        data: mealItem,
        message: 'Meal item updated successfully'
      });

    } catch (error) {
      console.error('Update meal item error:', error);
      res.status(500).json({ 
        error: 'Failed to update meal item',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }
);

// Delete meal item
router.delete('/:mealId/items/:itemId', authenticate, async (req, res) => {
  try {
    const { mealId, itemId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Check if user owns this meal
    const meal = await prisma.meal.findFirst({
      where: {
        id: mealId,
        userId: userId
      }
    });

    if (!meal) {
      return res.status(404).json({ error: 'Meal not found or not authorized' });
    }

    await prisma.mealItem.delete({
      where: { id: itemId }
    });

    res.json({
      success: true,
      message: 'Meal item deleted successfully'
    });

  } catch (error) {
    console.error('Delete meal item error:', error);
    res.status(500).json({ 
      error: 'Failed to delete meal item',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

export default router;
