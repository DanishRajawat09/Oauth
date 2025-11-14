// src/AuthToken.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

const AuthToken = ({ onAuthComplete }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTokens = async () => {
      try {
        // 1. Get `code` & `state` from URL
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");
        const state = params.get("state");

        if (!code) {
          throw new Error("No authorization code found in URL.");
        }

        // Get PKCE verifier from sessionStorage (saved before redirect)
        const codeVerifier = sessionStorage.getItem("pkce_code_verifier");
        if (!codeVerifier) {
          throw new Error("Missing PKCE code verifier.");
        }

        // 2. Exchange `code` for tokens
        const tokenRes = await axios.post("http://localhost:3000/oauth/token", {
          grant_type: "authorization_code",
          code,
          redirect_uri: "http://127.0.0.1:5500/callback.html",
          client_id: "c0db2fc1133d4378",
          code_verifier: codeVerifier,
        });

        const { access_token, refresh_token } = tokenRes.data;
        if (!access_token) throw new Error("No access token returned.");

        // Store tokens securely (here in localStorage for demo)
        localStorage.setItem("access_token", access_token);
        if (refresh_token) {
          localStorage.setItem("refresh_token", refresh_token);
        }

        // 3. Fetch user profile
        const userRes = await axios.get("http://localhost:3000/oauth/userinfo", {
          headers: { Authorization: `Bearer ${access_token}` },
        });

        // 4. Send profile + tokens back to parent app
        if (onAuthComplete) {
          onAuthComplete({
            tokens: tokenRes.data,
            user: userRes.data,
            state,
          });
        }

        setLoading(false);
      } catch (err) {
        console.error("AuthToken error:", err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchTokens();
  }, [onAuthComplete]);

  if (loading) return <p>Authorizing...</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;
  return <p>Authorization complete! You may close this tab.</p>;
};

export default AuthToken;
