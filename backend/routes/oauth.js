import express from "express";
import cors from "cors";
import crypto from "crypto";
import OAuthClient from "../models/OAuthClient.js";
import AuthCode from "../models/AuthCode.js";
import Token from "../models/Token.js";
import User from "../models/userModel.js";
import { generateAccessToken, generateRefreshToken, generateIdToken, getJWKS } from "../utils/jwt.js";

const router = express.Router();

// Configure CORS for OAuth endpoints
const corsOptions = {
  origin: ['http://localhost:5173', 'http://127.0.0.1:5500', 'http://localhost:3000', 'http://localhost:5500'],
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

router.use(cors(corsOptions));

/**
 * Public Client Info Endpoint
 */
router.get("/client/:clientId", async (req, res) => {
  try {
    const { clientId } = req.params;
    
    const client = await OAuthClient.findOne({ clientId }).select('name logo clientId');
    
    if (!client) {
      return res.status(404).json({ 
        error: "client_not_found",
        error_description: "Client not found"
      });
    }

    res.json({
      clientId: client.clientId,
      name: client.name,
      logo: client.logo
    });
  } catch (error) {
    console.error("Client info endpoint error:", error);
    res.status(500).json({ 
      error: "server_error",
      error_description: "An internal server error occurred"
    });
  }
});

/**
 * OAuth2 Authorization Endpoint
 */
router.get("/authorize", async (req, res) => {
  try {
    const { 
      client_id, 
      redirect_uri, 
      scope, 
      state, 
      code_challenge, 
      code_challenge_method,
      response_type 
    } = req.query;

    console.log("Authorization request received:", req.query);

    // Input validation
    if (!client_id || !redirect_uri || !response_type) {
      return res.status(400).json({ 
        error: "invalid_request",
        error_description: "Missing required parameters (client_id, redirect_uri, response_type)" 
      });
    }

    // Validate response_type
    if (response_type !== 'code') {
      return res.status(400).json({ 
        error: "unsupported_response_type",
        error_description: "Only 'code' response_type is supported" 
      });
    }

    // Validate client
    const client = await OAuthClient.findOne({ clientId: client_id });
    if (!client) {
      console.error("Invalid client_id:", client_id);
      return res.status(400).json({ 
        error: "invalid_client",
        error_description: "Invalid client_id" 
      });
    }

    console.log("Found client:", client.name);

    // Validate redirect URI
    if (!client.redirectUris.includes(redirect_uri)) {
      console.error("Invalid redirect_uri:", redirect_uri, "Allowed:", client.redirectUris);
      return res.status(400).json({ 
        error: "invalid_request",
        error_description: "Invalid redirect_uri" 
      });
    }

    // Check if user is authenticated
    if (!req.user) {
      // Redirect to login with OAuth params preserved
      const loginUrl = new URL('/login', req.get('origin') || 'http://localhost:5173');
      loginUrl.searchParams.set('redirect', req.originalUrl);
      return res.redirect(loginUrl.toString());
    }

    // User is authenticated, show consent screen
    const consentUrl = new URL('/oauth/authorize', req.get('origin') || 'http://localhost:5173');
    consentUrl.searchParams.set('client_id', client_id);
    consentUrl.searchParams.set('redirect_uri', redirect_uri);
    consentUrl.searchParams.set('scope', scope || 'openid profile email');
    consentUrl.searchParams.set('response_type', response_type);
    consentUrl.searchParams.set('client_name', client.name);
    consentUrl.searchParams.set('client_logo', client.logo || '');
    if (state) consentUrl.searchParams.set('state', state);
    if (code_challenge) consentUrl.searchParams.set('code_challenge', code_challenge);
    if (code_challenge_method) consentUrl.searchParams.set('code_challenge_method', code_challenge_method);

    // For API testing, return JSON instead of redirecting
    if (req.headers.accept && req.headers.accept.includes('application/json')) {
      return res.json({
        consent_url: consentUrl.toString(),
        client_name: client.name,
        client_logo: client.logo,
        requires_consent: true
      });
    }

    // Redirect browser to consent screen
    res.redirect(consentUrl.toString());

  } catch (error) {
    console.error("Authorization endpoint error:", error);
    res.status(500).json({ 
      error: "server_error",
      error_description: "Server error occurred" 
    });
  }
});

/**
 * OAuth2 Authorization Decision Endpoint - Handles consent
 */
router.post("/authorize/decision", async (req, res) => {
  try {
    const { 
      client_id, 
      redirect_uri, 
      scope, 
      state, 
      code_challenge, 
      code_challenge_method,
      action
    } = req.body;

    console.log("Authorization decision received:", req.body);

    // Validate required parameters
    if (!client_id || !redirect_uri || !action) {
      return res.status(400).json({ 
        error: "invalid_request",
        error_description: "Missing required parameters (client_id, redirect_uri, action)" 
      });
    }

    // Handle user denial
    if (action === 'deny') {
      const redirectUrl = new URL(redirect_uri);
      redirectUrl.searchParams.set("error", "access_denied");
      redirectUrl.searchParams.set("error_description", "User denied authorization");
      if (state) redirectUrl.searchParams.set("state", state);
      
      return res.json({
        redirect_url: redirectUrl.toString(),
        action: 'deny'
      });
    }

    // Handle user approval
    if (action === 'approve') {
      // Validate client
      const client = await OAuthClient.findOne({ clientId: client_id });
      if (!client) {
        return res.status(400).json({ 
          error: "invalid_client",
          error_description: "Invalid client_id" 
        });
      }

      // Validate redirect URI
      if (!client.redirectUris.includes(redirect_uri)) {
        return res.status(400).json({ 
          error: "invalid_request",
          error_description: "Invalid redirect_uri" 
        });
      }

      // Generate authorization code
      const code = crypto.randomBytes(32).toString("hex");
      
      // Create auth code record
      await AuthCode.create({
        code,
        clientId: client.clientId,
        userId: req.user?._id || 'demo-user-id',
        redirectUri: redirect_uri,
        codeChallenge: code_challenge,
        codeChallengeMethod: code_challenge_method,
        scope: scope || "openid profile email",
        expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes
      });

      // Build callback URL with plain text parameters
      const redirectUrl = new URL(redirect_uri);
      redirectUrl.searchParams.set("code", code);
      redirectUrl.searchParams.set("scope", scope || "openid profile email");
      redirectUrl.searchParams.set("client_id", client_id);
      if (state) redirectUrl.searchParams.set("state", state);
      
      console.log("Generated authorization code:", code.substring(0, 10) + "...");
      console.log("Returning callback URL:", redirectUrl.toString());

      return res.json({
        redirect_url: redirectUrl.toString(),
        code: code,
        action: 'approve',
        client_name: client.name,
        scope: scope || "openid profile email"
      });
    }

    return res.status(400).json({ 
      error: "invalid_request",
      error_description: "Invalid action parameter" 
    });

  } catch (error) {
    console.error("Authorization decision endpoint error:", error);
    res.status(500).json({ 
      error: "server_error",
      error_description: "Server error occurred" 
    });
  }
});

/**
 * OAuth2 Token Endpoint
 */
router.post("/token", async (req, res) => {
  try {
    const { 
      grant_type, 
      code, 
      redirect_uri, 
      client_id, 
      client_secret, 
      code_verifier, 
      refresh_token
    } = req.body;

    console.log("Token request:", { 
      grant_type, 
      client_id, 
      code: code ? code.substring(0, 10) + "..." : undefined,
      has_code_verifier: !!code_verifier,
      has_redirect_uri: !!redirect_uri
    });

    // Validate grant type
    if (!grant_type) {
      return res.status(400).json({ 
        error: "invalid_request",
        error_description: "grant_type parameter is required"
      });
    }

    // Handle refresh token grant
    if (grant_type === "refresh_token") {
      if (!refresh_token) {
        return res.status(400).json({ 
          error: "invalid_request",
          error_description: "refresh_token parameter is required"
        });
      }
      
      const token = await Token.findOne({ refreshToken: refresh_token });
      if (!token || token.expiresAt < new Date()) {
        if (token) await Token.deleteOne({ _id: token._id });
        return res.status(400).json({ 
          error: "invalid_grant",
          error_description: "Invalid or expired refresh token"
        });
      }
      
      // Create mock user for demo
      const mockUser = {
        _id: 'demo-user-id',
        email: 'demo@example.com',
        name: 'Demo User',
        firstName: 'Demo',
        lastName: 'User'
      };
      
      const client = await OAuthClient.findOne({ clientId: token.clientId });
      if (!client) {
        return res.status(400).json({ 
          error: "invalid_client",
          error_description: "Client not found"
        });
      }
      
      // Generate new tokens
      const newAccessToken = generateAccessToken(mockUser, client.clientId, token.scope);
      const newRefreshToken = generateRefreshToken();
      const idToken = token.scope && token.scope.includes("openid") ? 
        generateIdToken(mockUser) : undefined;
      
      // Update token record
      token.accessToken = newAccessToken;
      token.refreshToken = newRefreshToken;
      token.expiresAt = new Date(Date.now() + 15 * 60 * 1000);
      await token.save();
      
      const response = {
        access_token: newAccessToken,
        token_type: "Bearer",
        expires_in: 900,
        refresh_token: newRefreshToken,
        scope: token.scope
      };

      if (idToken) response.id_token = idToken;
      
      return res.json(response);
    }

    // Handle authorization code grant
    if (grant_type !== "authorization_code") {
      return res.status(400).json({ 
        error: "unsupported_grant_type",
        error_description: `Grant type '${grant_type}' is not supported`
      });
    }

    // Validate required parameters
    if (!code || !client_id) {
      return res.status(400).json({
        error: "invalid_request",
        error_description: "Missing required parameters: code, client_id"
      });
    }

    // Find and validate authorization code
    const authCode = await AuthCode.findOne({ code });
    if (!authCode) {
      console.error("Authorization code not found:", code.substring(0, 10) + "...");
      return res.status(400).json({ 
        error: "invalid_grant",
        error_description: "Authorization code not found"
      });
    }

    if (authCode.expiresAt < new Date()) {
      console.error("Authorization code expired");
      await AuthCode.deleteOne({ code });
      return res.status(400).json({ 
        error: "invalid_grant",
        error_description: "Authorization code has expired"
      });
    }

    console.log("Found valid auth code for client:", authCode.clientId);

    // Validate client match
    if (authCode.clientId !== client_id) {
      console.error("Client ID mismatch:", authCode.clientId, "vs", client_id);
      return res.status(400).json({ 
        error: "invalid_client",
        error_description: "Client ID mismatch"
      });
    }

    // Validate client exists
    const client = await OAuthClient.findOne({ clientId: client_id });
    if (!client) {
      return res.status(400).json({ 
        error: "invalid_client",
        error_description: "Client not found"
      });
    }

    // Validate client credentials for confidential clients
    if (!client.isPublic && (!client_secret || client_secret !== client.clientSecret)) {
      return res.status(401).json({ 
        error: "invalid_client",
        error_description: "Invalid client credentials"
      });
    }

    // Validate redirect URI if provided
    if (redirect_uri && redirect_uri !== authCode.redirectUri) {
      console.error("Redirect URI mismatch:", redirect_uri, "vs", authCode.redirectUri);
      return res.status(400).json({
        error: "invalid_grant",
        error_description: "Redirect URI mismatch"
      });
    }

    // PKCE validation
    if (authCode.codeChallenge) {
      if (!code_verifier) {
        return res.status(400).json({ 
          error: "invalid_request", 
          error_description: "Code verifier required for PKCE" 
        });
      }
      
      let calculatedChallenge;
      const method = authCode.codeChallengeMethod || "plain";
      
      if (method === "S256") {
        calculatedChallenge = crypto
          .createHash("sha256")
          .update(code_verifier)
          .digest("base64url");
      } else if (method === "plain") {
        calculatedChallenge = code_verifier;
      } else {
        return res.status(400).json({ 
          error: "invalid_request", 
          error_description: "Unsupported code challenge method" 
        });
      }

      if (calculatedChallenge !== authCode.codeChallenge) {
        console.error("PKCE verification failed:", {
          method: method,
          expected: authCode.codeChallenge,
          calculated: calculatedChallenge,
          verifier_length: code_verifier.length
        });
        return res.status(400).json({ 
          error: "invalid_grant", 
          error_description: "PKCE verification failed" 
        });
      }

      console.log("PKCE verification successful");
    }

    // Create mock user for demo
    const mockUser = {
      _id: 'demo-user-id',
      email: 'demo@example.com',
      name: 'Demo User',
      firstName: 'Demo',
      lastName: 'User',
      avatar: 'https://via.placeholder.com/64x64?text=DU'
    };

    // Generate tokens
    const accessToken = generateAccessToken(mockUser, client.clientId, authCode.scope);
    const newRefreshToken = generateRefreshToken();
    const idToken = authCode.scope && authCode.scope.includes("openid") ? 
      generateIdToken(mockUser) : undefined;

    // Save token to database
    await Token.create({
      accessToken,
      refreshToken: newRefreshToken,
      clientId: client.clientId,
      userId: 'demo-user-id',
      scope: authCode.scope,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000)
    });

    // Clean up authorization code
    await AuthCode.deleteOne({ _id: authCode._id });

    // Build response
    const response = {
      access_token: accessToken,
      token_type: "Bearer",
      expires_in: 900,
      refresh_token: newRefreshToken,
      scope: authCode.scope
    };

    if (idToken) response.id_token = idToken;

    console.log("Token exchange successful with scope:", authCode.scope);
    res.json(response);

  } catch (error) {
    console.error("Token endpoint error:", error);
    res.status(500).json({ 
      error: "server_error",
      error_description: "An internal server error occurred"
    });
  }
});

/**
 * OAuth2 UserInfo Endpoint
 */
router.get("/userinfo", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ 
        error: "invalid_token",
        error_description: "Authorization header must contain a Bearer token"
      });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ 
        error: "invalid_token",
        error_description: "Bearer token is required"
      });
    }

    const savedToken = await Token.findOne({ accessToken: token });
    
    if (!savedToken || savedToken.expiresAt < new Date()) {
      return res.status(401).json({ 
        error: "invalid_token",
        error_description: "Access token is invalid or expired"
      });
    }

    // Mock user data
    const mockUser = {
      sub: 'demo-user-id',
      email: 'demo@example.com',
      email_verified: true,
      name: 'Demo User',
      given_name: 'Demo',
      family_name: 'User',
      picture: 'https://via.placeholder.com/64x64?text=DU'
    };

    // Filter response based on scopes
    const userInfo = { sub: mockUser.sub };
    const scopes = savedToken.scope ? savedToken.scope.split(" ") : [];
    
    if (scopes.includes("openid") && mockUser.name) {
      userInfo.name = mockUser.name;
    }

    if (scopes.includes("email")) {
      userInfo.email = mockUser.email;
      userInfo.email_verified = mockUser.email_verified;
    }

    if (scopes.includes("profile")) {
      if (mockUser.given_name) userInfo.given_name = mockUser.given_name;
      if (mockUser.family_name) userInfo.family_name = mockUser.family_name;
      if (mockUser.picture) userInfo.picture = mockUser.picture;
    }

    console.log("UserInfo request with scopes:", scopes, "returning:", userInfo);
    res.json(userInfo);

  } catch (error) {
    console.error("UserInfo endpoint error:", error);
    res.status(500).json({ 
      error: "server_error",
      error_description: "An internal server error occurred"
    });
  }
});

/**
 * JWKS Endpoint
 */
router.get("/.well-known/jwks.json", (req, res) => {
  try {
    const jwks = getJWKS();
    res.json(jwks);
  } catch (error) {
    console.error("JWKS endpoint error:", error);
    res.status(500).json({ 
      error: "server_error",
      error_description: "Unable to generate JWKS"
    });
  }
});

export default router;