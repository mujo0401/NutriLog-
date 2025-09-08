import { Router } from 'express';
import passport from '../config/passport';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Middleware to check if Google OAuth is configured
const checkGoogleOAuthConfig = (req: any, res: any, next: any) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(503).json({
      error: 'ServiceUnavailable',
      message: 'Google OAuth is not configured on this server'
    });
  }
  next();
};

// Start Google OAuth flow
router.get('/google', 
  checkGoogleOAuthConfig,
  passport.authenticate('google', { 
    scope: ['profile', 'email'] 
  })
);

// Google OAuth callback
router.get('/google/callback',
  checkGoogleOAuthConfig,
  passport.authenticate('google', { 
    failureRedirect: `${process.env.FRONTEND_URL}/login?error=oauth_failed`,
    session: false
  }),
  async (req, res) => {
    try {
      const user = req.user as any;
      
      if (!user) {
        return res.redirect(`${process.env.FRONTEND_URL}/login?error=oauth_failed`);
      }

      // Generate JWT tokens
      const accessToken = jwt.sign(
        { 
          userId: user.id, 
          email: user.email,
          type: 'access'
        },
        process.env.JWT_SECRET as any,
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' } as any
      );

      const refreshToken = jwt.sign(
        { 
          userId: user.id,
          email: user.email,
          type: 'refresh'
        },
        process.env.JWT_REFRESH_SECRET as any,
        { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' } as any
      );

      // Store refresh token in database
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now

      await prisma.refreshToken.create({
        data: {
          token: refreshToken,
          userId: user.id,
          expiresAt,
        },
      });

      // Prepare user data for frontend
      const userData = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isEmailVerified: user.isEmailVerified || true,
      };

      // Encode tokens and user data for URL
      const encodedAccessToken = encodeURIComponent(accessToken);
      const encodedRefreshToken = encodeURIComponent(refreshToken);
      const encodedUserData = encodeURIComponent(JSON.stringify(userData));

      // Redirect to frontend with tokens
      const redirectUrl = `${process.env.FRONTEND_URL}/auth/callback?access_token=${encodedAccessToken}&refresh_token=${encodedRefreshToken}&user=${encodedUserData}`;
      
      res.redirect(redirectUrl);
    } catch (error) {
      console.error('OAuth callback error:', error);
      res.redirect(`${process.env.FRONTEND_URL}/login?error=oauth_server_error`);
    }
  }
);

export default router;
