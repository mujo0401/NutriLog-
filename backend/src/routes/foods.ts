// Food API routes - search, get details, add custom foods
import express from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import axios from 'axios';
import rateLimit from 'express-rate-limit';

const router = express.Router();
const prisma = new PrismaClient();

// Rate limiting for search endpoints
const searchRateLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // 30 requests per minute
  message: { error: 'Too many search requests, please try again later.' }
});

// Validation schemas
const searchSchema = z.object({
  query: z.string().min(1, 'Search query must be at least 1 character').max(100, 'Search query cannot exceed 100 characters'),
  page: z.string().optional().transform(val => val ? parseInt(val) : 1),
  limit: z.string().optional().transform(val => val ? parseInt(val) : 20)
});

const addFoodSchema = z.object({
  name: z.string().min(1).max(200),
  brand: z.string().optional(),
  servingSizeAmount: z.number().positive(),
  servingSizeUnit: z.string().min(1).max(50),
  caloriesPer100g: z.number().min(0),
  proteinPer100g: z.number().min(0),
  carbsPer100g: z.number().min(0),
  fatPer100g: z.number().min(0),
  fiberPer100g: z.number().min(0).optional().default(0),
  sugarPer100g: z.number().min(0).optional().default(0),
  sodiumPer100g: z.number().min(0).optional().default(0),
  barcode: z.string().optional()
});

// Search foods from multiple sources
router.get('/search', 
  searchRateLimit, 
  validate({ query: searchSchema }), 
  async (req, res) => {
    try {
      const { query, page = 1, limit = 20 } = req.query as any;
      const results = [];

      // Search local database first
      const localFoods = await prisma.food.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { brand: { contains: query, mode: 'insensitive' } }
          ]
        },
        take: Math.min(limit, 50),
        skip: (page - 1) * limit,
        orderBy: [
          { name: 'asc' }
        ]
      });

      results.push(...localFoods.map(food => ({
        ...food,
        source: 'local'
      })));

      // Search USDA FoodData Central if we need more results
      if (results.length < limit) {
        try {
          const usdaResults = await searchUSDAFoods(query, limit - results.length);
          results.push(...usdaResults);
        } catch (error) {
          console.error('USDA search failed:', error);
        }
      }

      // Search Open Food Facts if we still need more results
      if (results.length < limit) {
        try {
          const offResults = await searchOpenFoodFacts(query, limit - results.length);
          results.push(...offResults);
        } catch (error) {
          console.error('Open Food Facts search failed:', error);
        }
      }

      res.json({
        success: true,
        data: results.slice(0, limit),
        pagination: {
          page,
          limit,
          total: results.length
        }
      });

    } catch (error) {
      console.error('Food search error:', error);
      res.status(500).json({ 
        error: 'Food search failed',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }
);

// Get food by ID with detailed nutrition info
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    
    let food;
    
    // Check if it's a local database ID (CUID format)
    if (!id.startsWith('usda_') && !id.startsWith('off_')) {
      food = await prisma.food.findUnique({
        where: {
          id: id
        }
      });
    }
    
    // If not found locally, try external APIs
    if (!food) {
      if (id.startsWith('usda_')) {
        food = await getUSDAFoodDetails(id.replace('usda_', ''));
      } else if (id.startsWith('off_')) {
        food = await getOpenFoodFactsDetails(id.replace('off_', ''));
      }
    }

    if (!food) {
      return res.status(404).json({ error: 'Food not found' });
    }

    res.json({
      success: true,
      data: food
    });

  } catch (error) {
    console.error('Get food error:', error);
    res.status(500).json({ 
      error: 'Failed to get food details',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Add custom food
router.post('/', 
  authenticate, 
  validate({ body: addFoodSchema }), 
  async (req, res) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }
      
      const food = await prisma.food.create({
        data: {
          ...req.body,
          createdBy: userId
        }
      });

      res.status(201).json({
        success: true,
        data: food,
        message: 'Food added successfully'
      });

    } catch (error) {
      console.error('Add food error:', error);
      res.status(500).json({ 
        error: 'Failed to add food',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }
);

// Update custom food
router.put('/:id', 
  authenticate, 
  validate({ body: addFoodSchema }), 
  async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      // Check if user owns this food
      const existingFood = await prisma.food.findFirst({
        where: {
          id: id,
          createdBy: userId
        }
      });

      if (!existingFood) {
        return res.status(404).json({ error: 'Food not found or not authorized' });
      }

      const food = await prisma.food.update({
        where: { id: id },
        data: req.body
      });

      res.json({
        success: true,
        data: food,
        message: 'Food updated successfully'
      });

    } catch (error) {
      console.error('Update food error:', error);
      res.status(500).json({ 
        error: 'Failed to update food',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }
);

// Delete custom food
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Check if user owns this food
    const food = await prisma.food.findFirst({
      where: {
        id: id,
        createdBy: userId
      }
    });

    if (!food) {
      return res.status(404).json({ error: 'Food not found or not authorized' });
    }

    await prisma.food.delete({
      where: { id: id }
    });

    res.json({
      success: true,
      message: 'Food deleted successfully'
    });

  } catch (error) {
    console.error('Delete food error:', error);
    res.status(500).json({ 
      error: 'Failed to delete food',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Search USDA FoodData Central
async function searchUSDAFoods(query: string, limit: number) {
  if (!process.env.USDA_API_KEY) {
    return [];
  }

  try {
    // Clean the query string to avoid URL encoding issues
    const cleanQuery = query.trim().replace(/[^\w\s-]/g, ' ').replace(/\s+/g, ' ');
    
    // Use the correct request format that matches the working curl command
    const response = await axios.get('https://api.nal.usda.gov/fdc/v1/foods/search', {
      params: {
        query: cleanQuery,
        pageSize: Math.min(limit, 50), // USDA API supports up to 200, use 50 to match default
        api_key: process.env.USDA_API_KEY
        // Remove dataType parameter to test if it's causing issues
      },
      timeout: 10000, // Increase timeout
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'NutriLog/1.0'
      }
    });

    return response.data.foods?.map((food: any) => ({
      id: `usda_${food.fdcId}`,
      name: food.description,
      brand: food.brandOwner || food.brandName,
      caloriesPer100g: food.foodNutrients?.find((n: any) => n.nutrientId === 1008)?.value || 0,
      proteinPer100g: food.foodNutrients?.find((n: any) => n.nutrientId === 1003)?.value || 0,
      carbsPer100g: food.foodNutrients?.find((n: any) => n.nutrientId === 1005)?.value || 0,
      fatPer100g: food.foodNutrients?.find((n: any) => n.nutrientId === 1004)?.value || 0,
      servingSizeAmount: 100,
      servingSizeUnit: 'g',
      source: 'usda'
    })) || [];
  } catch (error) {
    console.error('USDA API error:', {
      query: query,
      cleanQuery: query.trim().replace(/[^\w\s-]/g, ' ').replace(/\s+/g, ' '),
      error: error instanceof Error ? error.message : error,
      status: (error as any)?.response?.status,
      statusText: (error as any)?.response?.statusText,
      url: (error as any)?.config?.url,
      params: (error as any)?.config?.params
    });
    return [];
  }
}

// Search Open Food Facts
async function searchOpenFoodFacts(query: string, limit: number) {
  try {
    const response = await axios.get('https://world.openfoodfacts.org/cgi/search.pl', {
      params: {
        search_terms: query,
        search_simple: 1,
        action: 'process',
        json: 1,
        page_size: Math.min(limit, 20)
      },
      timeout: 5000
    });

    return response.data.products?.map((product: any) => ({
      id: `off_${product.code}`,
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
    })) || [];
  } catch (error) {
    console.error('Open Food Facts API error:', error);
    return [];
  }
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

export default router;
