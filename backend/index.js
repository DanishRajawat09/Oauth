import express from "express";
import dotenv from "dotenv";
import cors from "cors";
dotenv.config();
import cookieParser from "cookie-parser";
import connectDB from "./config/mongodb.js";
import authRouter from "./routes/authRoutes.js";
import userRouter from "./routes/userRoutes.js";
import oauthClientRoutes from "./routes/oauthClientRoutes.js";
import oauthRouter from "./routes/oauth.js";
import session from "express-session";
import bodyParser from "body-parser";
import User from "./models/userModel.js";
import jwt from "jsonwebtoken";
import comapnyRoutes from "./routes/comapny.js";

const app = express();
const port = process.env.PORT;
connectDB();

app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174","http://localhost:7000", "http://localhost:5500" ],
  credentials: true,
}));

// Session setup for OAuth flows
app.use(
  session({
    secret: process.env.SESSION_SECRET || "4XE5CRvXECRTxe45CR4xeec",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  })
);

// 🔹 UNIFIED middleware to attach req.user from BOTH session AND JWT
app.use(async (req, res, next) => {
  try {
    // Method 1: Try session first (for OAuth flows)
    if (req.session?.userId) {
      req.user = await User.findById(req.session.userId);
      if (req.user) {
        return next(); // Found user via session
      }
    }

    // Method 2: Try JWT from cookies (for regular web auth)
    if (req.cookies?.token) {
      try {
        const decoded = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
        const userId = decoded.id || decoded.sub;
        if (userId) {
          req.user = await User.findById(userId);
          if (req.user) {
            // Also set session for OAuth compatibility
            req.session.userId = req.user._id;
            return next();
          }
        }
      } catch (jwtError) {
        // JWT verification failed, continue to next method
      }
    }

    // Method 3: Try Bearer token from headers (for API calls)
    if (req.headers.authorization?.startsWith('Bearer ')) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decoded.id || decoded.sub;
        if (userId) {
          req.user = await User.findById(userId);
          if (req.user) {
            return next();
          }
        }
      } catch (bearerError) {
        // Bearer token verification failed
      }
    }

    // No authentication found - continue without req.user
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    next(); // Continue even if auth fails
  }
});

// API Endpoints
app.get("/", (req, res) => {
  res.send("API is working");
});

app.use("/auth", authRouter);
app.use("/user", userRouter);
app.use("/oauth", oauthRouter); // OAuth routes (expects session auth)
app.use("/oauth/clients", oauthClientRoutes); // Client management (expects JWT auth)
app.use("/comapnys", comapnyRoutes)

app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});