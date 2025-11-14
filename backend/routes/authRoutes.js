// authRoutes.js - Add the missing imports at the top

import express from "express";
import {
  register,
  login,
  logout,
  sendVerifyOtp,
  verifyEmail,
  isAuth,
  sendResetOtp,
  resetPassword,
} from "../controllers/authController.js";


// 🔹 ADD THIS IMPORT - Import your middleware
import { protect, userAuth } from "../middleweare/authMiddleware.js";
// Note: Fix the typo in your folder name from "middleweare" to "middleware" if needed

// 🔹 ADD THIS IMPORT for debugging (if you have userModel in controllers)
import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";

const router = express.Router();

// Existing routes
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.post("/send-verify-otp", userAuth, sendVerifyOtp);
router.post("/verify-account", userAuth, verifyEmail);
router.get("/is-auth", userAuth, isAuth);
router.post("/send-reset-otp", sendResetOtp);
router.post("/reset-password", resetPassword);

// 🔹 DEBUG ROUTES - Add these for testing

// 1. Test cookie authentication
router.get('/debug-cookie', async (req, res) => {
  try {
    console.log('=== COOKIE DEBUG ===');
    console.log('Cookies:', req.cookies);
    console.log('Token from cookie:', req.cookies?.token);
    
    if (req.cookies?.token) {
      try {
        const decoded = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
        console.log('Decoded token:', decoded);
        
        const user = await userModel.findById(decoded.id);
        console.log('User found:', user ? 'Yes' : 'No');
        
        res.json({
          success: true,
          cookieExists: !!req.cookies?.token,
          tokenValid: true,
          decoded: decoded,
          userFound: !!user,
          user: user ? {
            id: user._id,
            name: user.name,
            email: user.email
          } : null
        });
      } catch (jwtError) {
        console.log('JWT verification failed:', jwtError.message);
        res.json({
          success: false,
          cookieExists: !!req.cookies?.token,
          tokenValid: false,
          error: jwtError.message
        });
      }
    } else {
      res.json({
        success: false,
        cookieExists: false,
        message: 'No token cookie found'
      });
    }
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// 2. Test protect middleware
router.get('/debug-protect', protect, (req, res) => {
  res.json({
    success: true,
    message: 'Protect middleware worked!',
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email
    }
  });
});

// 3. Test global middleware
router.get('/debug-global', (req, res) => {
  res.json({
    success: true,
    message: 'Global middleware test',
    hasUser: !!req.user,
    user: req.user ? {
      id: req.user._id || req.user.id,
      name: req.user.name,
      email: req.user.email
    } : null,
    session: req.session?.userId || null
  });
});

export default router;