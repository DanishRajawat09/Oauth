import jwt from "jsonwebtoken";
import userModel from '../models/userModel.js';
import { verifyToken } from '../utils/jwt.js';

/**
 * Auth middleware for OAuth routes
 * Authenticates users for OAuth flows
 */
const userAuth = async (req, res, next) => {
  let token;

  // Check for token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // Check for token in cookies
  else if (req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    console.log('❌ No token provided');
    return res.status(401).json({ 
      success: false, 
      message: "Authentication token required" 
    });
  }

  try {
    console.log('🔍 Verifying token...');
    
    // Decode the token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('✅ Token verified with JWT_SECRET');
    } catch (jwtError) {
      console.log('❌ JWT verification failed:', jwtError.message);
      
      // Try with RSA public key if JWT_SECRET fails
      try {
        decoded = verifyToken(token);
        console.log('✅ Token verified with RSA key');
      } catch (rsaError) {
        console.log('❌ RSA verification also failed:', rsaError.message);
        return res.status(401).json({ 
          success: false, 
          message: "Invalid token" 
        });
      }
    }

    console.log('📋 Token payload:', {
      id: decoded.id,
      sub: decoded.sub,
      exp: decoded.exp,
      iat: decoded.iat
    });

    // Extract user ID from different token formats
    let userId;
    if (decoded.id) {
      userId = decoded.id; // Standard JWT format
    } else if (decoded.sub) {
      userId = decoded.sub; // OAuth/OpenID Connect format
    } else {
      console.log('❌ No user ID in token payload:', decoded);
      return res.status(401).json({ 
        success: false, 
        message: "Invalid token payload" 
      });
    }

    // Fetch full user object from database
    const user = await userModel.findById(userId).select('-password'); // Changed from User to userModel
    if (!user) {
      console.log('❌ User not found:', userId);
      return res.status(401).json({ 
        success: false, 
        message: "User not found" 
      });
    }

    console.log('✅ User authenticated:', user.email);
    // Set req.user with full user object (required for OAuth routes)
    req.user = user;
    next();

  } catch (error) {
    console.error('❌ Auth middleware error:', error);
    res.status(401).json({ 
      success: false, 
      message: "Authentication failed" 
    });
  }
};

/**
 * Enhanced protect middleware with better debugging
 */
const protect = async (req, res, next) => {
  let token;

  // Check Authorization header first
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
    console.log('🔍 Protect: Found Bearer token');
  }
  // Then check cookies
  else if (req.cookies.token) {
    token = req.cookies.token;
    console.log('🔍 Protect: Found cookie token');
  }

  if (!token) {
    console.log('❌ Protect: No token found');
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token'
    });
  }

  try {
    console.log('🔍 Protect: Verifying token...');
    
    // Try JWT_SECRET first
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('✅ Protect: Token verified with JWT_SECRET');
    } catch (jwtError) {
      console.log('⚠️ Protect: JWT_SECRET failed, trying RSA...');
      try {
        decoded = verifyToken(token);
        console.log('✅ Protect: Token verified with RSA');
      } catch (rsaError) {
        console.log('❌ Protect: Both verification methods failed');
        return res.status(401).json({
          success: false,
          message: 'Not authorized, invalid token'
        });
      }
    }

    // Extract user ID
    const userId = decoded.id || decoded.sub;
    if (!userId) {
      console.log('❌ Protect: No user ID in token');
      return res.status(401).json({
        success: false,
        message: 'Not authorized, invalid token payload'
      });
    }

    // Fetch user
    const user = await userModel.findById(userId).select('-password'); // Changed from User to userModel
    if (!user) {
      console.log('❌ Protect: User not found:', userId);
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    console.log('✅ Protect: User authenticated:', user.email);
    req.user = user;
    next();

  } catch (error) {
    console.error('❌ Protect middleware error:', error);
    res.status(401).json({
      success: false,
      message: 'Not authorized, token failed'
    });
  }
};

/**
 * Admin middleware
 */
const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    console.log('✅ Admin access granted:', req.user.email);
    next();
  } else {
    console.log('❌ Admin access denied:', req.user?.email || 'No user');
    res.status(403).json({
      success: false,
      message: 'Not authorized as admin'
    });
  }
};

/**
 * Cookie-based auth middleware
 */
const cookieAuth = async (req, res, next) => {
  try {
    const { token } = req.cookies;
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, no token'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const userId = decoded.id || decoded.sub;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, invalid token'
      });
    }

    // Fetch full user object
    const user = await userModel.findById(userId).select('-password'); // Changed from User to userModel
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found"
      });
    }

    req.user = user;
    next();

  } catch (error) {
    console.error('Cookie auth error:', error);
    res.status(401).json({
      success: false,
      message: 'Not authorized, invalid token'
    });
  }
};

export { userAuth, protect, admin, cookieAuth };
export default userAuth;