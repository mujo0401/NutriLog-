// Meal API routes - CRUD operations for meals and meal items
import express from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const mealSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  date: z.string().datetime(),
  items: z.array(z.object({
    foodId: z.string(),
    servingSize: z.number().positive(),
    servingUnit: z.string().min(1).max(50)
  })).min(1)
});

const updateMealSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.enum(['breakfast', 'lunch', 'dinner', 'snack']).optional(),
  date: z.string().datetime().optional(),
  items: z.array(z.object({
    id: z.string().optional(),
    foodId: z.string(),
    servingSize: z.number().positive(),
    servingUnit: z.string().min(1).max(50)
  })).min(1).optional()
});

// Get all meals for user with date filtering
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { date, startDate, endDate, type, page = '1', limit = '50' } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = Math.min(parseInt(limit as string), 100);

    let dateFilter: any = {};
    
    if (date) {
      const targetDate = new Date(date as string);
      const startOfDay = new Date(targetDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(targetDate);
      endOfDay.setHours(23, 59, 59, 999);
      
      dateFilter = {
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      };
    } else if (startDate && endDate) {
      dateFilter = {
        date: {
          gte: new Date(startDate as string),
          lte: new Date(endDate as string)
        }
      };
    }

    const whereClause: any = {
      userId,
      ...dateFilter
    };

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
        { createdAt: 'desc' }
      ],
      take: limitNum,
      skip: (pageNum - 1) * limitNum
    });

    const totalCount = await prisma.meal.count({
      where: whereClause
    });

    // Calculate nutrition totals for each meal
    const mealsWithNutrition = meals.map(meal => {
      const nutrition = meal.items.reduce((total, item) => {
        const multiplier = item.servingSize / 100; // Assuming nutrition is per 100g
        
        return {
          calories: total.calories + (item.food.calories * multiplier),
          protein: total.protein + (item.food.protein * multiplier),
          carbs: total.carbs + (item.food.carbs * multiplier),
          fat: total.fat + (item.food.fat * multiplier),
          fiber: total.fiber + ((item.food.fiber || 0) * multiplier),
          sugar: total.sugar + ((item.food.sugar || 0) * multiplier),
          sodium: total.sodium + ((item.food.sodium || 0) * multiplier)
        };
      }, {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0,
        sugar: 0,
        sodium: 0
      });

      return {
        ...meal,
        nutrition
      };
    });

    res.json({
      success: true,
      data: mealsWithNutrition,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: totalCount,
        pages: Math.ceil(totalCount / limitNum)
      }
    });

  } catch (error) {
    console.error('Get meals error:', error);
    res.status(500).json({ 
      error: 'Failed to get meals',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Get meal by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    const meal = await prisma.meal.findFirst({
      where: {
        id,
        userId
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

    // Calculate nutrition totals
    const nutrition = meal.items.reduce((total, item) => {
      const multiplier = item.servingSize / 100;
      
      return {
        calories: total.calories + (item.food.calories * multiplier),
        protein: total.protein + (item.food.protein * multiplier),
        carbs: total.carbs + (item.food.carbs * multiplier),
        fat: total.fat + (item.food.fat * multiplier),
        fiber: total.fiber + ((item.food.fiber || 0) * multiplier),
        sugar: total.sugar + ((item.food.sugar || 0) * multiplier),
        sodium: total.sodium + ((item.food.sodium || 0) * multiplier)
      };
    }, {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
      sodium: 0
    });

    res.json({
      success: true,
      data: {
        ...meal,
        nutrition
      }
    });

  } catch (error) {
    console.error('Get meal error:', error);
    res.status(500).json({ 
      error: 'Failed to get meal',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Create new meal
router.post('/', authMiddleware, validationMiddleware(mealSchema), async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { name, type, date, items } = req.body;

    // Create meal with items
    const meal = await prisma.meal.create({
      data: {
        name,
        type,
        date: new Date(date),
        userId,
        items: {
          create: items.map((item: any) => ({
            foodId: item.foodId,
            servingSize: item.servingSize,
            servingUnit: item.servingUnit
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
      message: 'Meal logged successfully'
    });

  } catch (error) {
    console.error('Create meal error:', error);
    res.status(500).json({ 
      error: 'Failed to create meal',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Update meal
router.put('/:id', authMiddleware, validationMiddleware(updateMealSchema), async (req, res) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    // Check if user owns this meal
    const existingMeal = await prisma.meal.findFirst({
      where: {
        id,
        userId
      },
      include: {
        items: true
      }
    });

    if (!existingMeal) {
      return res.status(404).json({ error: 'Meal not found or not authorized' });
    }

    const { items, ...mealData } = req.body;

    // Start transaction
    const updatedMeal = await prisma.$transaction(async (tx) => {
      // Update meal basic info
      const meal = await tx.meal.update({
        where: { id },
        data: {
          ...mealData,
          date: mealData.date ? new Date(mealData.date) : undefined
        }
      });

      // Update items if provided
      if (items) {
        // Delete existing items
        await tx.mealItem.deleteMany({
          where: { mealId: id }
        });

        // Create new items
        await tx.mealItem.createMany({
          data: items.map((item: any) => ({
            mealId: id,
            foodId: item.foodId,
            servingSize: item.servingSize,
            servingUnit: item.servingUnit
          }))
        });
      }

      // Return updated meal with items
      return tx.meal.findUnique({
        where: { id },
        include: {
          items: {
            include: {
              food: true
            }
          }
        }
      });
    });

    res.json({
      success: true,
      data: updatedMeal,
      message: 'Meal updated successfully'
    });

  } catch (error) {
    console.error('Update meal error:', error);
    res.status(500).json({ 
      error: 'Failed to update meal',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Delete meal
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    // Check if user owns this meal
    const meal = await prisma.meal.findFirst({
      where: {
        id,
        userId
      }
    });

    if (!meal) {
      return res.status(404).json({ error: 'Meal not found or not authorized' });
    }

    // Delete meal (cascade will delete items)
    await prisma.meal.delete({
      where: { id }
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

// Get nutrition summary for a date range
router.get('/nutrition/summary', authMiddleware, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { startDate, endDate, groupBy = 'day' } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'startDate and endDate are required' });
    }

    const meals = await prisma.meal.findMany({
      where: {
        userId,
        date: {
          gte: new Date(startDate as string),
          lte: new Date(endDate as string)
        }
      },
      include: {
        items: {
          include: {
            food: true
          }
        }
      },
      orderBy: {
        date: 'asc'
      }
    });

    // Group and calculate nutrition by specified period
    const groupedData = groupBy === 'day' 
      ? groupByDay(meals)
      : groupBy === 'week'
      ? groupByWeek(meals)
      : groupByMonth(meals);

    res.json({
      success: true,
      data: groupedData,
      period: {
        startDate,
        endDate,
        groupBy
      }
    });

  } catch (error) {
    console.error('Get nutrition summary error:', error);
    res.status(500).json({ 
      error: 'Failed to get nutrition summary',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Helper functions for grouping nutrition data
function groupByDay(meals: any[]) {
  const grouped = new Map();

  meals.forEach(meal => {
    const dateKey = meal.date.toISOString().split('T')[0];
    
    if (!grouped.has(dateKey)) {
      grouped.set(dateKey, {
        date: dateKey,
        meals: [],
        nutrition: {
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          fiber: 0,
          sugar: 0,
          sodium: 0
        }
      });
    }

    const dayData = grouped.get(dateKey);
    dayData.meals.push(meal);

    // Calculate nutrition for this meal
    meal.items.forEach((item: any) => {
      const multiplier = item.servingSize / 100;
      dayData.nutrition.calories += item.food.calories * multiplier;
      dayData.nutrition.protein += item.food.protein * multiplier;
      dayData.nutrition.carbs += item.food.carbs * multiplier;
      dayData.nutrition.fat += item.food.fat * multiplier;
      dayData.nutrition.fiber += (item.food.fiber || 0) * multiplier;
      dayData.nutrition.sugar += (item.food.sugar || 0) * multiplier;
      dayData.nutrition.sodium += (item.food.sodium || 0) * multiplier;
    });
  });

  return Array.from(grouped.values());
}

function groupByWeek(meals: any[]) {
  // Implementation for weekly grouping
  const grouped = new Map();
  
  meals.forEach(meal => {
    const date = new Date(meal.date);
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay());
    const weekKey = startOfWeek.toISOString().split('T')[0];
    
    if (!grouped.has(weekKey)) {
      grouped.set(weekKey, {
        weekStarting: weekKey,
        meals: [],
        nutrition: {
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          fiber: 0,
          sugar: 0,
          sodium: 0
        }
      });
    }

    const weekData = grouped.get(weekKey);
    weekData.meals.push(meal);

    // Calculate nutrition
    meal.items.forEach((item: any) => {
      const multiplier = item.servingSize / 100;
      weekData.nutrition.calories += item.food.calories * multiplier;
      weekData.nutrition.protein += item.food.protein * multiplier;
      weekData.nutrition.carbs += item.food.carbs * multiplier;
      weekData.nutrition.fat += item.food.fat * multiplier;
      weekData.nutrition.fiber += (item.food.fiber || 0) * multiplier;
      weekData.nutrition.sugar += (item.food.sugar || 0) * multiplier;
      weekData.nutrition.sodium += (item.food.sodium || 0) * multiplier;
    });
  });

  return Array.from(grouped.values());
}

function groupByMonth(meals: any[]) {
  // Implementation for monthly grouping
  const grouped = new Map();
  
  meals.forEach(meal => {
    const date = new Date(meal.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    if (!grouped.has(monthKey)) {
      grouped.set(monthKey, {
        month: monthKey,
        meals: [],
        nutrition: {
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          fiber: 0,
          sugar: 0,
          sodium: 0
        }
      });
    }

    const monthData = grouped.get(monthKey);
    monthData.meals.push(meal);

    // Calculate nutrition
    meal.items.forEach((item: any) => {
      const multiplier = item.servingSize / 100;
      monthData.nutrition.calories += item.food.calories * multiplier;
      monthData.nutrition.protein += item.food.protein * multiplier;
      monthData.nutrition.carbs += item.food.carbs * multiplier;
      monthData.nutrition.fat += item.food.fat * multiplier;
      monthData.nutrition.fiber += (item.food.fiber || 0) * multiplier;
      monthData.nutrition.sugar += (item.food.sugar || 0) * multiplier;
      monthData.nutrition.sodium += (item.food.sodium || 0) * multiplier;
    });
  });

  return Array.from(grouped.values());
}

export default router;
