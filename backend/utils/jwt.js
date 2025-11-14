// backend/utils/jwt.js
import fs from "fs";
import jwt from "jsonwebtoken";

const privateKey = fs.readFileSync("keys/private.pem", "utf8");
const publicKey = fs.readFileSync("keys/public.pem", "utf8");

// Create JWT
export const generateToken = (payload, expiresIn = "1h") => {
  return jwt.sign(payload, privateKey, {
    algorithm: "RS256",
    expiresIn
  });
};

// Verify JWT
export const verifyToken = (token) => {
  return jwt.verify(token, publicKey, { algorithms: ["RS256"] });
};

// ADD these functions to your existing jwt.js file (keep your current functions intact)

import crypto from "crypto";

// Generate Access Token (OAuth2 specific)
export const generateAccessToken = (user, clientId, scope, expiresIn = "15m") => {
  const payload = {
    sub: user._id.toString(),
    client_id: clientId,
    scope: scope,
    iat: Math.floor(Date.now() / 1000),
    token_type: "access_token"
  };
  
  return jwt.sign(payload, privateKey, {
    algorithm: "RS256",
    expiresIn
  });
};

// Generate Refresh Token
export const generateRefreshToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

// Generate ID Token (OpenID Connect)
export const generateIdToken = (user, expiresIn = "1h") => {
  const payload = {
    sub: user._id.toString(),
    name: user.name,
    email: user.email,
    email_verified: !!user.isVerified,
    iat: Math.floor(Date.now() / 1000),
    aud: "your-client-id", // You might want to make this dynamic
    iss: "your-issuer-url" // Replace with your actual issuer URL
  };

  // Add optional profile claims
  if (user.firstName) payload.given_name = user.firstName;
  if (user.lastName) payload.family_name = user.lastName;
  if (user.avatar) payload.picture = user.avatar;
  
  return jwt.sign(payload, privateKey, {
    algorithm: "RS256",
    expiresIn
  });
};

// Generate JWKS (JSON Web Key Set) for public key discovery
export const getJWKS = () => {
  // Convert PEM to JWK format
  // This is a simplified version - you might want to use a library like 'node-jwks' for production
  const publicKeyBase64 = publicKey
    .replace(/-----BEGIN PUBLIC KEY-----/, "")
    .replace(/-----END PUBLIC KEY-----/, "")
    .replace(/\n/g, "");

  return {
    keys: [
      {
        kty: "RSA",
        use: "sig",
        alg: "RS256",
        kid: "main-key-id", // You should generate a unique key ID
        n: publicKeyBase64, // This is simplified - proper JWK requires modulus extraction
        e: "AQAB" // Standard RSA exponent
      }
    ]
  };
};
