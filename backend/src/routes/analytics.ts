// Analytics API routes - nutrition analytics and dashboard data
import express from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const dateRangeSchema = z.object({
  startDate: z.string().datetime(),
  endDate: z.string().datetime()
});

// Get daily nutrition summary
router.get('/daily/:date', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { date } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const targetDate = new Date(date);
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const meals = await prisma.meal.findMany({
      where: {
        userId: userId,
        date: {
          gte: startOfDay,
          lte: endOfDay
        }
      },
      include: {
        items: true
      }
    });

    // Calculate total nutrition for the day
    const totalNutrition = meals.reduce((total, meal) => {
      const mealNutrition = meal.items.reduce((mealTotal, item) => ({
        calories: mealTotal.calories + item.caloriesConsumed,
        protein: mealTotal.protein + item.proteinConsumed,
        carbs: mealTotal.carbs + item.carbsConsumed,
        fat: mealTotal.fat + item.fatConsumed,
        fiber: mealTotal.fiber + item.fiberConsumed,
        sodium: mealTotal.sodium + item.sodiumConsumed,
        sugar: mealTotal.sugar + item.sugarConsumed
      }), {
        calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0, sugar: 0
      });

      return {
        calories: total.calories + mealNutrition.calories,
        protein: total.protein + mealNutrition.protein,
        carbs: total.carbs + mealNutrition.carbs,
        fat: total.fat + mealNutrition.fat,
        fiber: total.fiber + mealNutrition.fiber,
        sodium: total.sodium + mealNutrition.sodium,
        sugar: total.sugar + mealNutrition.sugar
      };
    }, {
      calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0, sugar: 0
    });

    // Get user goals
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        dailyCalorieGoal: true,
        dailyProteinGoal: true,
        dailyCarbGoal: true,
        dailyFatGoal: true
      }
    });

    // Calculate progress against goals
    const progress = {
      calories: user?.dailyCalorieGoal ? (totalNutrition.calories / user.dailyCalorieGoal) * 100 : 0,
      protein: user?.dailyProteinGoal ? (totalNutrition.protein / user.dailyProteinGoal) * 100 : 0,
      carbs: user?.dailyCarbGoal ? (totalNutrition.carbs / user.dailyCarbGoal) * 100 : 0,
      fat: user?.dailyFatGoal ? (totalNutrition.fat / user.dailyFatGoal) * 100 : 0
    };

    res.json({
      success: true,
      data: {
        date: targetDate.toISOString().split('T')[0],
        totalNutrition,
        goals: {
          calories: user?.dailyCalorieGoal || 0,
          protein: user?.dailyProteinGoal || 0,
          carbs: user?.dailyCarbGoal || 0,
          fat: user?.dailyFatGoal || 0
        },
        progress,
        mealBreakdown: meals.map(meal => ({
          id: meal.id,
          type: meal.mealType,
          itemCount: meal.items.length,
          nutrition: meal.items.reduce((mealTotal, item) => ({
            calories: mealTotal.calories + item.caloriesConsumed,
            protein: mealTotal.protein + item.proteinConsumed,
            carbs: mealTotal.carbs + item.carbsConsumed,
            fat: mealTotal.fat + item.fatConsumed
          }), { calories: 0, protein: 0, carbs: 0, fat: 0 })
        }))
      }
    });

  } catch (error) {
    console.error('Daily analytics error:', error);
    res.status(500).json({ 
      error: 'Failed to get daily analytics',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Get weekly nutrition trends
router.get('/weekly', 
  authenticate, 
  validate({ query: dateRangeSchema }), 
  async (req, res) => {
    try {
      const userId = req.user?.id;
      const { startDate, endDate } = req.query;

      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const start = new Date(startDate as string);
      const end = new Date(endDate as string);

      const meals = await prisma.meal.findMany({
        where: {
          userId: userId,
          date: {
            gte: start,
            lte: end
          }
        },
        include: {
          items: true
        },
        orderBy: {
          date: 'asc'
        }
      });

      // Group by day and calculate daily totals
      const dailyData = new Map<string, any>();

      meals.forEach(meal => {
        const dateKey = meal.date.toISOString().split('T')[0];
        
        if (!dailyData.has(dateKey)) {
          dailyData.set(dateKey, {
            date: dateKey,
            calories: 0,
            protein: 0,
            carbs: 0,
            fat: 0,
            fiber: 0,
            sodium: 0,
            sugar: 0,
            mealCount: 0
          });
        }

        const dayData = dailyData.get(dateKey);
        dayData.mealCount++;

        meal.items.forEach(item => {
          dayData.calories += item.caloriesConsumed;
          dayData.protein += item.proteinConsumed;
          dayData.carbs += item.carbsConsumed;
          dayData.fat += item.fatConsumed;
          dayData.fiber += item.fiberConsumed;
          dayData.sodium += item.sodiumConsumed;
          dayData.sugar += item.sugarConsumed;
        });
      });

      const weeklyData = Array.from(dailyData.values());

      res.json({
        success: true,
        data: weeklyData
      });

    } catch (error) {
      console.error('Weekly analytics error:', error);
      res.status(500).json({ 
        error: 'Failed to get weekly analytics',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }
);

// Get monthly nutrition trends
router.get('/monthly', 
  authenticate, 
  validate({ query: dateRangeSchema }), 
  async (req, res) => {
    try {
      const userId = req.user?.id;
      const { startDate, endDate } = req.query;

      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const start = new Date(startDate as string);
      const end = new Date(endDate as string);

      const meals = await prisma.meal.findMany({
        where: {
          userId: userId,
          date: {
            gte: start,
            lte: end
          }
        },
        include: {
          items: true
        }
      });

      // Calculate monthly averages and trends
      const totalNutrition = meals.reduce((total, meal) => {
        meal.items.forEach(item => {
          total.calories += item.caloriesConsumed;
          total.protein += item.proteinConsumed;
          total.carbs += item.carbsConsumed;
          total.fat += item.fatConsumed;
          total.fiber += item.fiberConsumed;
          total.sodium += item.sodiumConsumed;
          total.sugar += item.sugarConsumed;
        });
        return total;
      }, {
        calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0, sugar: 0
      });

      // Calculate number of days with logged meals
      const uniqueDays = new Set(meals.map(meal => meal.date.toISOString().split('T')[0]));
      const daysCount = uniqueDays.size;

      const averages = daysCount > 0 ? {
        calories: totalNutrition.calories / daysCount,
        protein: totalNutrition.protein / daysCount,
        carbs: totalNutrition.carbs / daysCount,
        fat: totalNutrition.fat / daysCount,
        fiber: totalNutrition.fiber / daysCount,
        sodium: totalNutrition.sodium / daysCount,
        sugar: totalNutrition.sugar / daysCount
      } : {
        calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0, sugar: 0
      };

      res.json({
        success: true,
        data: {
          period: {
            startDate: start.toISOString().split('T')[0],
            endDate: end.toISOString().split('T')[0],
            daysWithData: daysCount
          },
          totals: totalNutrition,
          averages: averages,
          mealCount: meals.length
        }
      });

    } catch (error) {
      console.error('Monthly analytics error:', error);
      res.status(500).json({ 
        error: 'Failed to get monthly analytics',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }
);

// Get top consumed foods
router.get('/top-foods', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { days = '30', limit = '10' } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const daysCount = parseInt(days as string);
    const limitCount = parseInt(limit as string);

    const sinceDate = new Date();
    sinceDate.setDate(sinceDate.getDate() - daysCount);

    const meals = await prisma.meal.findMany({
      where: {
        userId: userId,
        date: {
          gte: sinceDate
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

    // Count food consumption frequency
    const foodCounts = new Map<string, any>();

    meals.forEach(meal => {
      meal.items.forEach(item => {
        const foodId = item.food.id;
        
        if (!foodCounts.has(foodId)) {
          foodCounts.set(foodId, {
            food: item.food,
            count: 0,
            totalQuantity: 0,
            totalCalories: 0
          });
        }

        const foodData = foodCounts.get(foodId);
        foodData.count++;
        foodData.totalQuantity += item.quantity;
        foodData.totalCalories += item.caloriesConsumed;
      });
    });

    const topFoods = Array.from(foodCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, limitCount);

    res.json({
      success: true,
      data: topFoods
    });

  } catch (error) {
    console.error('Top foods analytics error:', error);
    res.status(500).json({ 
      error: 'Failed to get top foods',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

export default router;
