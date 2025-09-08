// User profile API routes - manage user profile, goals, and preferences
import express from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import bcrypt from 'bcrypt';

const router = express.Router();
const prisma = new PrismaClient();

// Validation schemas
const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
  preferredUnits: z.enum(['metric', 'imperial']).optional(),
  timezone: z.string().optional()
});

const updateGoalsSchema = z.object({
  dailyCalorieGoal: z.number().positive().optional(),
  dailyProteinGoal: z.number().min(0).optional(),
  dailyCarbGoal: z.number().min(0).optional(),
  dailyFatGoal: z.number().min(0).optional()
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(100)
});

// Get user profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        dailyCalorieGoal: true,
        dailyProteinGoal: true,
        dailyCarbGoal: true,
        dailyFatGoal: true,
        preferredUnits: true,
        timezone: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      error: 'Failed to get profile',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Update user profile
router.put('/profile', 
  authenticate, 
  validate({ body: updateProfileSchema }), 
  async (req, res) => {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const user = await prisma.user.update({
        where: { id: userId },
        data: req.body,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          dailyCalorieGoal: true,
          dailyProteinGoal: true,
          dailyCarbGoal: true,
          dailyFatGoal: true,
          preferredUnits: true,
          timezone: true,
          createdAt: true,
          updatedAt: true
        }
      });

      res.json({
        success: true,
        data: user,
        message: 'Profile updated successfully'
      });

    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ 
        error: 'Failed to update profile',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }
);

// Update nutrition goals
router.put('/goals', 
  authenticate, 
  validate({ body: updateGoalsSchema }), 
  async (req, res) => {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      const user = await prisma.user.update({
        where: { id: userId },
        data: req.body,
        select: {
          dailyCalorieGoal: true,
          dailyProteinGoal: true,
          dailyCarbGoal: true,
          dailyFatGoal: true
        }
      });

      res.json({
        success: true,
        data: user,
        message: 'Goals updated successfully'
      });

    } catch (error) {
      console.error('Update goals error:', error);
      res.status(500).json({ 
        error: 'Failed to update goals',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }
);

// Change password
router.put('/password', 
  authenticate, 
  validate({ body: changePasswordSchema }), 
  async (req, res) => {
    try {
      const userId = req.user?.id;
      const { currentPassword, newPassword } = req.body;

      if (!userId) {
        return res.status(401).json({ error: 'User not authenticated' });
      }

      // Get current user with password hash
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { passwordHash: true }
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Verify current password
      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isCurrentPasswordValid) {
        return res.status(400).json({ error: 'Current password is incorrect' });
      }

      // Hash new password
      const saltRounds = 12;
      const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

      // Update password
      await prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash }
      });

      res.json({
        success: true,
        message: 'Password changed successfully'
      });

    } catch (error) {
      console.error('Change password error:', error);
      res.status(500).json({ 
        error: 'Failed to change password',
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }
);

// Get user's favorite foods
router.get('/favorites', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const favorites = await prisma.userFavoriteFood.findMany({
      where: { userId: userId },
      include: {
        food: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json({
      success: true,
      data: favorites.map(fav => ({
        id: fav.id,
        food: fav.food,
        createdAt: fav.createdAt
      }))
    });

  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ 
      error: 'Failed to get favorite foods',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Add food to favorites
router.post('/favorites/:foodId', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { foodId } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Check if already favorited
    const existing = await prisma.userFavoriteFood.findFirst({
      where: {
        userId: userId,
        foodId: foodId
      }
    });

    if (existing) {
      return res.status(400).json({ error: 'Food already in favorites' });
    }

    // Check if food exists
    const food = await prisma.food.findUnique({
      where: { id: foodId }
    });

    if (!food) {
      return res.status(404).json({ error: 'Food not found' });
    }

    const favorite = await prisma.userFavoriteFood.create({
      data: {
        userId: userId,
        foodId: foodId
      },
      include: {
        food: true
      }
    });

    res.status(201).json({
      success: true,
      data: favorite,
      message: 'Added to favorites'
    });

  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({ 
      error: 'Failed to add to favorites',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Remove food from favorites
router.delete('/favorites/:foodId', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;
    const { foodId } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const deleted = await prisma.userFavoriteFood.deleteMany({
      where: {
        userId: userId,
        foodId: foodId
      }
    });

    if (deleted.count === 0) {
      return res.status(404).json({ error: 'Favorite not found' });
    }

    res.json({
      success: true,
      message: 'Removed from favorites'
    });

  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({ 
      error: 'Failed to remove from favorites',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

// Delete user account
router.delete('/account', authenticate, async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    // Delete user account (this will cascade delete related data)
    await prisma.user.delete({
      where: { id: userId }
    });

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ 
      error: 'Failed to delete account',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
});

export default router;
