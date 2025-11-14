import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import axios from 'axios';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { FaCopy, FaCheck } from 'react-icons/fa';

const Developers = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [clients, setClients] = useState([]);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [createLoading, setCreateLoading] = useState(false);
    const [clientForm, setClientForm] = useState({
        name: '',
        redirectUris: [''],
        logo: '',
        isPublic: false
    });
    const navigate = useNavigate();
    const location = useLocation();

    // Set active tab based on URL path
    useEffect(() => {
        const path = location.pathname;
        if (path.includes('/create')) {
            setActiveTab('create');
            setShowCreateForm(true);
        } else if (path.includes('/client')) {
            setActiveTab('clients');
        } else {
            setActiveTab('overview');
        }
    }, [location.pathname]);

    useEffect(() => {
        const checkAuthStatus = async () => {
            try {
                const res = await axios.get("http://localhost:8000/user/data", {
                    withCredentials: true,
                });
                
                if (res.data.success && res.data.userData) {
                    setUser(res.data.userData);
                    if (activeTab === 'clients' || activeTab === 'create') {
                        await fetchClients();
                    }
                } else {
                    navigate('/login');
                }
            } catch (err) {
                console.log("User not logged in");
                navigate('/login');
            } finally {
                setLoading(false);
            }
        };

        checkAuthStatus();
    }, [navigate, activeTab]);

    const fetchClients = async () => {
        try {
            const res = await axios.get("http://localhost:8000/oauth/client/user", {
                withCredentials: true,
            });
            if (res.data.success) {
                setClients(res.data.clients);
            }
        } catch (error) {
            console.error('Error fetching clients:', error);
        }
    };

    const handleCreateClient = async (e) => {
        e.preventDefault();
        setCreateLoading(true);
        
        try {
            const formData = {
                ...clientForm,
                redirectUris: clientForm.redirectUris.filter(uri => uri.trim() !== '')
            };
            
            const res = await axios.post("http://localhost:8000/oauth/client/register", formData, {
                withCredentials: true,
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (res.data.success) {
                setClientForm({ name: '', redirectUris: [''], logo: '', isPublic: false });
                setShowCreateForm(false);
                await fetchClients();
                setActiveTab('clients');
                navigate('/developers/client');
            }
        } catch (error) {
            console.error('Error creating client:', error);
            alert('Error creating client: ' + (error.response?.data?.message || error.message));
        } finally {
            setCreateLoading(false);
        }
    };

    const addRedirectUri = () => {
        setClientForm(prev => ({
            ...prev,
            redirectUris: [...prev.redirectUris, '']
        }));
    };

    const removeRedirectUri = (index) => {
        setClientForm(prev => ({
            ...prev,
            redirectUris: prev.redirectUris.filter((_, i) => i !== index)
        }));
    };

    const updateRedirectUri = (index, value) => {
        setClientForm(prev => ({
            ...prev,
            redirectUris: prev.redirectUris.map((uri, i) => i === index ? value : uri)
        }));
    };

    // CodeBlock component with syntax highlighting and copy button
    const CodeBlock = ({ code, language = 'javascript' }) => {
        const [copied, setCopied] = useState(false);
        
        return (
            <div style={{ position: 'relative' }}>
                <SyntaxHighlighter 
                    language={language} 
                    style={atomDark}
                    customStyle={{ 
                        borderRadius: '8px',
                        padding: '1.5rem',
                        margin: '1rem 0',
                        fontSize: '0.9rem',
                        background: '#00111c',
                        border: '1px solid rgba(0, 230, 255, 0.3)'
                    }}
                >
                    {code}
                </SyntaxHighlighter>
                <CopyToClipboard text={code} onCopy={() => {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                }}>
                    <button style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        background: 'rgba(0, 255, 255, 0.1)',
                        border: '1px solid rgba(0, 230, 255, 0.4)',
                        borderRadius: '4px',
                        padding: '0.5rem',
                        cursor: 'pointer',
                        color: '#00ffff',
                        display: 'flex',
                        alignItems: 'center'
                    }}>
                        {copied ? <FaCheck style={{ color: '#00ff00' }} /> : <FaCopy />}
                    </button>
                </CopyToClipboard>
            </div>
        );
    };

    // Styling with dark theme and aqua accents
    const containerStyles = {
        minHeight: '100vh',
        backgroundColor: '#0a0e17',
        color: '#e0f7fa',
        display: 'flex',
        flexDirection: 'column',
        backgroundImage: 'radial-gradient(circle at 15% 50%, rgba(0, 50, 80, 0.1), transparent 40%)'
    };

    const mainContentStyles = {
        flex: 1,
        padding: '2rem 1rem',
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%'
    };

    const headerStyles = {
        textAlign: 'center',
        marginBottom: '3rem',
        padding: '2rem',
        background: 'linear-gradient(135deg, rgba(0, 30, 60, 0.8), rgba(0, 20, 40, 0.9))',
        borderRadius: '12px',
        border: '1px solid rgba(0, 230, 255, 0.4)',
        boxShadow: '0 0 15px rgba(0, 200, 255, 0.2)'
    };

    const titleStyles = {
        fontSize: '2.8rem',
        fontWeight: 'bold',
        marginBottom: '1rem',
        background: 'linear-gradient(45deg, #00ffff, #00ccff, #00aaff)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        textShadow: '0 0 10px rgba(0, 200, 255, 0.3)'
    };

    const tabStyles = {
        display: 'flex',
        marginBottom: '2rem',
        borderBottom: '1px solid rgba(0, 230, 255, 0.3)',
        gap: '1rem',
        overflowX: 'auto',
        paddingBottom: '0.5rem'
    };

    const tabButtonStyles = (active) => ({
        padding: '1rem 2rem',
        background: active ? 'linear-gradient(135deg, #00ffff, #00ccff)' : 'transparent',
        color: active ? '#001122' : '#00ffff',
        border: active ? 'none' : '1px solid rgba(0, 230, 255, 0.4)',
        borderRadius: '8px 8px 0 0',
        cursor: 'pointer',
        fontSize: '1rem',
        fontWeight: '600',
        transition: 'all 0.3s ease',
        whiteSpace: 'nowrap',
        boxShadow: active ? '0 0 10px rgba(0, 200, 255, 0.4)' : 'none'
    });

    const sectionStyles = {
        background: 'linear-gradient(135deg, rgba(0, 17, 34, 0.7), rgba(0, 30, 60, 0.8))',
        border: '1px solid rgba(0, 230, 255, 0.3)',
        borderRadius: '12px',
        padding: '2rem',
        marginBottom: '2rem',
        boxShadow: '0 0 10px rgba(0, 100, 150, 0.2)'
    };

    const buttonStyles = {
        background: 'linear-gradient(135deg, #00ffff, #00ccff)',
        color: '#001122',
        border: 'none',
        padding: '0.75rem 2rem',
        borderRadius: '8px',
        fontSize: '1rem',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        margin: '0.5rem',
        textDecoration: 'none',
        display: 'inline-block',
        boxShadow: '0 0 10px rgba(0, 200, 255, 0.3)'
    };

    const inputStyles = {
        background: 'rgba(0, 17, 34, 0.5)',
        border: '1px solid rgba(0, 230, 255, 0.4)',
        borderRadius: '8px',
        padding: '0.75rem',
        color: '#00ffff',
        fontSize: '1rem',
        width: '100%',
        marginBottom: '1rem'
    };

    const cardStyles = {
        background: 'linear-gradient(135deg, rgba(0, 17, 34, 0.7), rgba(0, 30, 60, 0.8))',
        border: '1px solid rgba(0, 230, 255, 0.3)',
        borderRadius: '12px',
        padding: '1.5rem',
        marginBottom: '1rem',
        boxShadow: '0 0 8px rgba(0, 150, 200, 0.2)'
    };

    if (loading) {
        return (
            <div style={containerStyles}>
                <Navbar />
                <div style={{ ...mainContentStyles, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ 
                            fontSize: '3rem', 
                            marginBottom: '1rem',
                            background: 'linear-gradient(45deg, #00ffff, #00aaff)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                        }}>
                            ⚡
                        </div>
                        <p style={{ color: '#a0f0ff' }}>Loading Developer Portal...</p>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div style={containerStyles}>
            <Navbar userName={user?.name} />
            
            <main style={mainContentStyles}>
                {/* Header */}
                <div style={headerStyles}>
                    <h1 style={titleStyles}>Developer Portal</h1>
                    <p style={{ 
                        color: '#a0f0ff', 
                        fontSize: '1.2rem',
                        maxWidth: '800px',
                        margin: '0 auto',
                        textShadow: '0 0 5px rgba(0, 200, 255, 0.3)'
                    }}>
                        Build powerful integrations with Zenuxs OAuth2 & OpenID Connect
                    </p>
                </div>

                {/* Navigation Tabs */}
                <div style={tabStyles}>
                    <button 
                        style={tabButtonStyles(activeTab === 'overview')}
                        onClick={() => {
                            setActiveTab('overview');
                            navigate('/developers');
                        }}
                    >
                        📖 Overview
                    </button>
                    <button 
                        style={tabButtonStyles(activeTab === 'clients')}
                        onClick={() => {
                            setActiveTab('clients');
                            navigate('/developer/clients/my');
                        }}
                    >
                        🔧 My Apps
                    </button>
                    <button 
                        style={tabButtonStyles(activeTab === 'create')}
                        onClick={() => {
                            setActiveTab('create');
                            setShowCreateForm(true);
                            navigate('/developer/client/create');
                        }}
                    >
                        ➕ Create App
                    </button>
                </div>

                {/* Content based on active tab */}
                {activeTab === 'overview' && (
                    <>
                        {/* Getting Started */}
                        <div style={sectionStyles}>
                            <h2 style={{ 
                                color: '#00e6ff', 
                                marginBottom: '1.5rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}>
                                <span style={{
                                    background: 'linear-gradient(45deg, #00aaff, #00ffff)',
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.2rem'
                                }}>🚀</span>
                                Getting Started
                            </h2>
                            <p style={{ color: '#a0f0ff', marginBottom: '1rem' }}>
                                Zenuxs provides OAuth2 and OpenID Connect authentication services. Follow these steps to integrate "Login with Zenuxs" into your application:
                            </p>
                            <ol style={{ color: '#a0f0ff', lineHeight: '1.8' }}>
                                <li>Create an OAuth application in the "My Apps" tab</li>
                                <li>Configure your redirect URIs</li>
                                <li>Implement the OAuth2 flow in your application</li>
                                <li>Use the access token to access user information</li>
                            </ol>
                        </div>

                        {/* OAuth2 Flow */}
                        <div style={sectionStyles}>
                            <h2 style={{ 
                                color: '#00e6ff', 
                                marginBottom: '1.5rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}>
                                <span style={{
                                    background: 'linear-gradient(45deg, #00aaff, #00ffff)',
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.2rem'
                                }}>🔐</span>
                                OAuth2 Authorization Flow
                            </h2>
                            
                            <h3 style={{ 
                                color: '#00ccff', 
                                marginTop: '2rem',
                                borderBottom: '1px solid rgba(0, 200, 255, 0.3)',
                                paddingBottom: '0.5rem'
                            }}>
                                Step 1: Authorization Request
                            </h3>
                            <p style={{ color: '#a0f0ff' }}>Redirect users to the authorization endpoint:</p>
                            <CodeBlock
                                language="http"
                                code={`GET https://accounts.zenuxs.com/oauth/authorize?
  client_id=YOUR_CLIENT_ID&
  redirect_uri=YOUR_REDIRECT_URI&
  scope=openid%20email%20profile&
  state=RANDOM_STATE&
  code_challenge=CODE_CHALLENGE&
  code_challenge_method=S256`}
                            />

                            <h3 style={{ 
                                color: '#00ccff', 
                                marginTop: '2rem',
                                borderBottom: '1px solid rgba(0, 200, 255, 0.3)',
                                paddingBottom: '0.5rem'
                            }}>
                                Step 2: Exchange Code for Token
                            </h3>
                            <p style={{ color: '#a0f0ff' }}>Exchange the authorization code for an access token:</p>
                            <CodeBlock
                                language="http"
                                code={`POST https://accounts.zenuxs.com/oauth/token
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&
code=AUTHORIZATION_CODE&
redirect_uri=YOUR_REDIRECT_URI&
client_id=YOUR_CLIENT_ID&
client_secret=YOUR_CLIENT_SECRET&
code_verifier=CODE_VERIFIER`}
                            />

                            <h3 style={{ 
                                color: '#00ccff', 
                                marginTop: '2rem',
                                borderBottom: '1px solid rgba(0, 200, 255, 0.3)',
                                paddingBottom: '0.5rem'
                            }}>
                                Step 3: Get User Information
                            </h3>
                            <p style={{ color: '#a0f0ff' }}>Use the access token to fetch user data:</p>
                            <CodeBlock
                                language="http"
                                code={`GET https://accounts.zenuxs.com/oauth/userinfo
Authorization: Bearer ACCESS_TOKEN`}
                            />
                        </div>

                        {/* Integration Examples */}
                        <div style={sectionStyles}>
                            <h2 style={{ 
                                color: '#00e6ff', 
                                marginBottom: '1.5rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}>
                                <span style={{
                                    background: 'linear-gradient(45deg, #00aaff, #00ffff)',
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.2rem'
                                }}>💻</span>
                                Integration Examples
                            </h2>
                            
                            <h3 style={{ 
                                color: '#00ccff', 
                                marginTop: '1.5rem',
                                borderBottom: '1px solid rgba(0, 200, 255, 0.3)',
                                paddingBottom: '0.5rem'
                            }}>
                                JavaScript (Frontend)
                            </h3>
                            <CodeBlock
                                language="javascript"
                                code={`// Generate PKCE challenge
function generateCodeChallenge() {
  const codeVerifier = crypto.randomUUID() + crypto.randomUUID();
  const encoder = new TextEncoder();
  const data = encoder.encode(codeVerifier);
  return crypto.subtle.digest('SHA-256', data).then(hash => {
    const base64 = btoa(String.fromCharCode(...new Uint8Array(hash)));
    return {
      codeVerifier,
      codeChallenge: base64.replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=/g, '')
    };
  });
}

// Initiate OAuth flow
async function loginWithZenuxs() {
  const { codeVerifier, codeChallenge } = await generateCodeChallenge();
  localStorage.setItem('code_verifier', codeVerifier);
  
  const params = new URLSearchParams({
    client_id: 'YOUR_CLIENT_ID',
    redirect_uri: 'http://localhost:3000/callback',
    scope: 'openid email profile',
    state: crypto.randomUUID(),
    code_challenge: codeChallenge,
    code_challenge_method: 'S256'
  });
  
  window.location.href = 'https://accounts.zenuxs.com/oauth/authorize?' + params;
}

// Handle callback
async function handleCallback() {
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get('code');
  const codeVerifier = localStorage.getItem('code_verifier');
  
  const response = await fetch('https://accounts.zenuxs.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: 'http://localhost:3000/callback',
      client_id: 'YOUR_CLIENT_ID',
      code_verifier: codeVerifier
    })
  });
  
  const tokens = await response.json();
  
  // Get user info
  const userResponse = await fetch('https://accounts.zenuxs.com/oauth/userinfo', {
    headers: { Authorization: 'Bearer ' + tokens.access_token }
  });
  
  const user = await userResponse.json();
  console.log('User:', user);
}`}
                            />

                            <h3 style={{ 
                                color: '#00ccff', 
                                marginTop: '2rem',
                                borderBottom: '1px solid rgba(0, 200, 255, 0.3)',
                                paddingBottom: '0.5rem'
                            }}>
                                Node.js (Backend)
                            </h3>
                            <CodeBlock
                                language="javascript"
                                code={`const express = require('express');
const axios = require('axios');
const crypto = require('crypto');

const app = express();

// Login route
app.get('/auth/zenuxs', (req, res) => {
  const state = crypto.randomBytes(16).toString('hex');
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
  
  req.session.state = state;
  req.session.codeVerifier = codeVerifier;
  
  const authUrl = new URL('https://accounts.zenuxs.com/oauth/authorize');
  authUrl.searchParams.set('client_id', process.env.ZENUXS_CLIENT_ID);
  authUrl.searchParams.set('redirect_uri', 'http://localhost:3000/auth/zenuxs/callback');
  authUrl.searchParams.set('scope', 'openid email profile');
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('code_challenge', codeChallenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');
  
  res.redirect(authUrl.toString());
});

// Callback route
app.get('/auth/zenuxs/callback', async (req, res) => {
  const { code, state } = req.query;
  
  if (state !== req.session.state) {
    return res.status(400).send('Invalid state');
  }
  
  try {
    // Exchange code for tokens
    const tokenResponse = await axios.post('https://accounts.zenuxs.com/oauth/token', {
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: 'http://localhost:3000/auth/zenuxs/callback',
      client_id: process.env.ZENUXS_CLIENT_ID,
      client_secret: process.env.ZENUXS_CLIENT_SECRET,
      code_verifier: req.session.codeVerifier
    }, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    
    const { access_token } = tokenResponse.data;
    
    // Get user info
    const userResponse = await axios.get('https://accounts.zenuxs.com/oauth/userinfo', {
      headers: { Authorization: 'Bearer ' + access_token }
    });
    
    req.session.user = userResponse.data;
    res.redirect('/dashboard');
  } catch (error) {
    console.error('OAuth error:', error);
    res.status(500).send('Authentication failed');
  }
});`}
                            />

                            <h3 style={{ 
                                color: '#00ccff', 
                                marginTop: '2rem',
                                borderBottom: '1px solid rgba(0, 200, 255, 0.3)',
                                paddingBottom: '0.5rem'
                            }}>
                                Python (Django/Flask)
                            </h3>
                            <CodeBlock
                                language="python"
                                code={`import requests
import secrets
import hashlib
import base64
from urllib.parse import urlencode

def generate_pkce():
    code_verifier = base64.urlsafe_b64encode(secrets.token_bytes(32)).decode('utf-8').rstrip('=')
    code_challenge = base64.urlsafe_b64encode(
        hashlib.sha256(code_verifier.encode()).digest()
    ).decode('utf-8').rstrip('=')
    return code_verifier, code_challenge

def login_with_zenuxs(request):
    code_verifier, code_challenge = generate_pkce()
    state = secrets.token_urlsafe(16)
    
    request.session['code_verifier'] = code_verifier
    request.session['state'] = state
    
    params = {
        'client_id': 'YOUR_CLIENT_ID',
        'redirect_uri': 'http://localhost:8000/auth/callback',
        'scope': 'openid email profile',
        'state': state,
        'code_challenge': code_challenge,
        'code_challenge_method': 'S256'
    }
    
    auth_url = f"https://accounts.zenuxs.com/oauth/authorize?{urlencode(params)}"
    return redirect(auth_url)

def handle_callback(request):
    code = request.GET.get('code')
    state = request.GET.get('state')
    
    if state != request.session.get('state'):
        return HttpResponse('Invalid state', status=400)
    
    # Exchange code for tokens
    token_data = {
        'grant_type': 'authorization_code',
        'code': code,
        'redirect_uri': 'http://localhost:8000/auth/callback',
        'client_id': 'YOUR_CLIENT_ID',
        'client_secret': 'YOUR_CLIENT_SECRET',
        'code_verifier': request.session.get('code_verifier')
    }
    
    response = requests.post('https://accounts.zenuxs.com/oauth/token', data=token_data)
    tokens = response.json()
    
    # Get user info
    user_response = requests.get(
        'https://accounts.zenuxs.com/oauth/userinfo',
        headers={'Authorization': f"Bearer {tokens['access_token']}"}
    )
    
    user_data = user_response.json()
    request.session['user'] = user_data
    
    return redirect('/dashboard')`}
                            />
                        </div>

                        {/* API Endpoints */}
                        <div style={sectionStyles}>
                            <h2 style={{ 
                                color: '#00e6ff', 
                                marginBottom: '1.5rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}>
                                <span style={{
                                    background: 'linear-gradient(45deg, #00aaff, #00ffff)',
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.2rem'
                                }}>🔗</span>
                                API Endpoints
                            </h2>
                            
                            <div style={{ marginBottom: '2rem' }}>
                                <h3 style={{ color: '#00ccff' }}>Authorization Endpoint</h3>
                                <code style={{ 
                                    color: '#88ffff', 
                                    background: 'rgba(0, 17, 34, 0.5)',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '4px'
                                }}>GET https://accounts.zenuxs.com/oauth/authorize</code>
                                <p style={{ color: '#88ffff', margin: '0.5rem 0' }}>Parameters:</p>
                                <ul style={{ color: '#88ffff' }}>
                                    <li><strong>client_id</strong>: Your application's client ID</li>
                                    <li><strong>redirect_uri</strong>: Must match registered URI</li>
                                    <li><strong>scope</strong>: Space-separated list (openid, email, profile)</li>
                                    <li><strong>state</strong>: Random string for CSRF protection</li>
                                    <li><strong>code_challenge</strong>: PKCE challenge (recommended)</li>
                                    <li><strong>code_challenge_method</strong>: S256 or plain</li>
                                </ul>
                            </div>

                            <div style={{ marginBottom: '2rem' }}>
                                <h3 style={{ color: '#00ccff' }}>Token Endpoint</h3>
                                <code style={{ 
                                    color: '#88ffff', 
                                    background: 'rgba(0, 17, 34, 0.5)',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '4px'
                                }}>POST https://accounts.zenuxs.com/oauth/token</code>
                                <p style={{ color: '#88ffff', margin: '0.5rem 0' }}>Parameters:</p>
                                <ul style={{ color: '#88ffff' }}>
                                    <li><strong>grant_type</strong>: "authorization_code" or "refresh_token"</li>
                                    <li><strong>code</strong>: Authorization code from callback</li>
                                    <li><strong>redirect_uri</strong>: Must match authorization request</li>
                                    <li><strong>client_id</strong>: Your application's client ID</li>
                                    <li><strong>client_secret</strong>: Your client secret (confidential clients)</li>
                                    <li><strong>code_verifier</strong>: PKCE verifier</li>
                                </ul>
                            </div>

                            <div style={{ marginBottom: '2rem' }}>
                                <h3 style={{ color: '#00ccff' }}>UserInfo Endpoint</h3>
                                <code style={{ 
                                    color: '#88ffff', 
                                    background: 'rgba(0, 17, 34, 0.5)',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '4px'
                                }}>GET https://accounts.zenuxs.com/oauth/userinfo</code>
                                <p style={{ color: '#88ffff', margin: '0.5rem 0' }}>Headers:</p>
                                <ul style={{ color: '#88ffff' }}>
                                    <li><strong>Authorization</strong>: Bearer {`access_token`}</li>
                                </ul>
                            </div>

                            <div>
                                <h3 style={{ color: '#00ccff' }}>JWKS Endpoint</h3>
                                <code style={{ 
                                    color: '#88ffff', 
                                    background: 'rgba(0, 17, 34, 0.5)',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '4px'
                                }}>GET https://accounts.zenuxs.com/oauth/.well-known/jwks.json</code>
                                <p style={{ color: '#88ffff', margin: '0.5rem 0' }}>Public keys for token verification</p>
                            </div>
                        </div>

                        {/* Scopes */}
                        <div style={sectionStyles}>
                            <h2 style={{ 
                                color: '#00e6ff', 
                                marginBottom: '1.5rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}>
                                <span style={{
                                    background: 'linear-gradient(45deg, #00aaff, #00ffff)',
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.2rem'
                                }}>🎯</span>
                                Available Scopes
                            </h2>
                            <div style={{ display: 'grid', gap: '1rem' }}>
                                <div>
                                    <strong style={{ color: '#00ccff' }}>openid</strong>
                                    <p style={{ color: '#88ffff', margin: '0.5rem 0' }}>Required for OpenID Connect. Provides the 'sub' claim with user ID.</p>
                                </div>
                                <div>
                                    <strong style={{ color: '#00ccff' }}>email</strong>
                                    <p style={{ color: '#88ffff', margin: '0.5rem 0' }}>Access to user's email address and verification status.</p>
                                </div>
                                <div>
                                    <strong style={{ color: '#00ccff' }}>profile</strong>
                                    <p style={{ color: '#88ffff', margin: '0.5rem 0' }}>Access to user's profile information (name, avatar, etc.).</p>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {activeTab === 'clients' && (
                    <div style={sectionStyles}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h2 style={{ 
                                color: '#00e6ff', 
                                margin: 0,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}>
                                <span style={{
                                    background: 'linear-gradient(45deg, #00aaff, #00ffff)',
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.2rem'
                                }}>🔧</span>
                                My OAuth Applications
                            </h2>
                            <button 
                                style={buttonStyles}
                                onClick={() => {
                                    setActiveTab('create');
                                    setShowCreateForm(true);
                                    navigate('/developers/client/create');
                                }}
                            >
                                ➕ Create New App
                            </button>
                        </div>
                        
                        {clients.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '3rem', color: '#a0f0ff' }}>
                                <div style={{ 
                                    fontSize: '3rem', 
                                    marginBottom: '1rem',
                                    background: 'linear-gradient(45deg, #00ffff, #00aaff)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent'
                                }}>
                                    📱
                                </div>
                                <h3 style={{ color: '#00e6ff' }}>No applications yet</h3>
                                <p>Create your first OAuth application to get started with Zenuxs authentication.</p>
                                <button 
                                    style={buttonStyles}
                                    onClick={() => {
                                        setActiveTab('create');
                                        setShowCreateForm(true);
                                        navigate('/developers/client/create');
                                    }}
                                >
                                    Create First App
                                </button>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gap: '1rem' }}>
                                {clients.map(client => (
                                    <div key={client._id} style={cardStyles}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                                                    {client.logo && (
                                                        <img 
                                                            src={client.logo} 
                                                            alt={client.name}
                                                            style={{ 
                                                                width: '48px', 
                                                                height: '48px', 
                                                                borderRadius: '8px', 
                                                                marginRight: '1rem',
                                                                border: '1px solid rgba(0, 230, 255, 0.3)'
                                                            }}
                                                        />
                                                    )}
                                                    <h3 style={{ color: '#00e6ff', margin: 0 }}>{client.name}</h3>
                                                    {client.isPublic && (
                                                        <span style={{ 
                                                            background: 'linear-gradient(45deg, #00ffff, #00aaff)', 
                                                            color: '#001122', 
                                                            padding: '0.25rem 0.75rem', 
                                                            borderRadius: '4px', 
                                                            fontSize: '0.85rem',
                                                            marginLeft: '1rem',
                                                            fontWeight: '600'
                                                        }}>
                                                            Public
                                                        </span>
                                                    )}
                                                </div>
                                                
                                                <div style={{ marginBottom: '1rem' }}>
                                                    <p style={{ color: '#a0f0ff', margin: '0.5rem 0' }}>
                                                        <strong>Client ID:</strong> 
                                                        <code style={{ 
                                                            background: 'rgba(0, 17, 34, 0.5)', 
                                                            padding: '0.25rem 0.5rem', 
                                                            borderRadius: '4px', 
                                                            marginLeft: '0.5rem',
                                                            border: '1px solid rgba(0, 230, 255, 0.3)'
                                                        }}>
                                                            {client.clientId}
                                                        </code>
                                                    </p>
                                                    
                                                    <p style={{ color: '#a0f0ff', margin: '0.5rem 0' }}>
                                                        <strong>Redirect URIs:</strong>
                                                    </p>
                                                    <ul style={{ color: '#66ffaa', margin: '0.5rem 0 0 1rem' }}>
                                                        {client.redirectUris.map((uri, index) => (
                                                            <li key={index} style={{ marginBottom: '0.25rem' }}>
                                                                <code style={{ 
                                                                    background: 'rgba(0, 17, 34, 0.5)', 
                                                                    padding: '0.25rem 0.5rem', 
                                                                    borderRadius: '4px',
                                                                    border: '1px solid rgba(0, 230, 255, 0.3)'
                                                                }}>
                                                                    {uri}
                                                                </code>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                                
                                                <div style={{ fontSize: '0.9rem', color: '#66ffaa' }}>
                                                    Created: {new Date(client.createdAt).toLocaleDateString()}
                                                </div>
                                            </div>
                                            
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button 
                                                    style={{ 
                                                        ...buttonStyles, 
                                                        background: 'transparent', 
                                                        color: '#00ffff', 
                                                        border: '1px solid rgba(0, 230, 255, 0.4)',
                                                        padding: '0.5rem 1rem',
                                                        boxShadow: 'none'
                                                    }}
                                                    onClick={() => navigate(`/developers/client/${client._id}/edit`)}
                                                >
                                                    ✏️ Edit
                                                </button>
                                                <button 
                                                    style={{ 
                                                        ...buttonStyles, 
                                                        background: 'linear-gradient(135deg, #ff4444, #cc0000)', 
                                                        padding: '0.5rem 1rem',
                                                        boxShadow: '0 0 8px rgba(255, 50, 50, 0.3)'
                                                    }}
                                                    onClick={() => {
                                                        if (window.confirm('Are you sure you want to delete this application? This action cannot be undone.')) {
                                                            handleDeleteClient(client._id);
                                                        }
                                                    }}
                                                >
                                                    🗑️ Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'create' && (
                    <div style={sectionStyles}>
                        <h2 style={{ 
                            color: '#00e6ff', 
                            marginBottom: '2rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px'
                        }}>
                            <span style={{
                                background: 'linear-gradient(45deg, #00aaff, #00ffff)',
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.2rem'
                            }}>➕</span>
                            Create OAuth Application
                        </h2>
                        
                        <form onSubmit={handleCreateClient}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', color: '#00ffff', marginBottom: '0.5rem' }}>
                                    Application Name *
                                </label>
                                <input
                                    type="text"
                                    style={inputStyles}
                                    placeholder="My Awesome App"
                                    value={clientForm.name}
                                    onChange={(e) => setClientForm(prev => ({ ...prev, name: e.target.value }))}
                                    required
                                />
                                <small style={{ color: '#a0f0ff' }}>
                                    This name will be displayed to users during authorization
                                </small>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', color: '#00ffff', marginBottom: '0.5rem' }}>
                                    Application Logo URL
                                </label>
                                <input
                                    type="url"
                                    style={inputStyles}
                                    placeholder="https://example.com/logo.png"
                                    value={clientForm.logo}
                                    onChange={(e) => setClientForm(prev => ({ ...prev, logo: e.target.value }))}
                                />
                                <small style={{ color: '#a0f0ff' }}>
                                    Optional: URL to your application's logo (will be shown during authorization)
                                </small>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', color: '#00ffff', marginBottom: '0.5rem' }}>
                                    Redirect URIs *
                                </label>
                                {clientForm.redirectUris.map((uri, index) => (
                                    <div key={index} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <input
                                            type="url"
                                            style={{ ...inputStyles, marginBottom: 0, flex: 1 }}
                                            placeholder="https://example.com/auth/callback"
                                            value={uri}
                                            onChange={(e) => updateRedirectUri(index, e.target.value)}
                                            required
                                        />
                                        {clientForm.redirectUris.length > 1 && (
                                            <button
                                                type="button"
                                                style={{
                                                    background: '#ff4444',
                                                    color: '#ffffff',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    padding: '0.5rem',
                                                    cursor: 'pointer',
                                                    minWidth: '40px'
                                                }}
                                                onClick={() => removeRedirectUri(index)}
                                            >
                                                ❌
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    style={{
                                        background: 'transparent',
                                        color: '#00ffff',
                                        border: '1px solid rgba(0, 230, 255, 0.4)',
                                        borderRadius: '4px',
                                        padding: '0.5rem 1rem',
                                        cursor: 'pointer',
                                        marginTop: '0.5rem'
                                    }}
                                    onClick={addRedirectUri}
                                >
                                    ➕ Add Another URI
                                </button>
                                <small style={{ display: 'block', color: '#a0f0ff', marginTop: '0.5rem' }}>
                                    Valid URLs where users will be redirected after authorization. Use http://localhost for development.
                                </small>
                            </div>

                            <div style={{ marginBottom: '2rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', color: '#00ffff', cursor: 'pointer' }}>
                                    <input
                                        type="checkbox"
                                        checked={clientForm.isPublic}
                                        onChange={(e) => setClientForm(prev => ({ ...prev, isPublic: e.target.checked }))}
                                        style={{ 
                                            marginRight: '0.5rem',
                                            width: '18px',
                                            height: '18px',
                                            accentColor: '#00ffff'
                                        }}
                                    />
                                    Public Application
                                </label>
                                <small style={{ display: 'block', color: '#a0f0ff', marginTop: '0.5rem' }}>
                                    Public applications (like SPAs and mobile apps) don't receive a client secret. 
                                    Use PKCE for security. Confidential applications (server-side) get a client secret.
                                </small>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                <button
                                    type="button"
                                    style={{
                                        background: 'transparent',
                                        color: '#00ffff',
                                        border: '1px solid rgba(0, 230, 255, 0.4)',
                                        borderRadius: '8px',
                                        padding: '0.75rem 2rem',
                                        cursor: 'pointer'
                                    }}
                                    onClick={() => {
                                        setShowCreateForm(false);
                                        setActiveTab('clients');
                                        navigate('/developers/client');
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    style={{
                                        ...buttonStyles,
                                        opacity: createLoading ? 0.6 : 1,
                                        cursor: createLoading ? 'not-allowed' : 'pointer'
                                    }}
                                    disabled={createLoading}
                                >
                                    {createLoading ? '⏳ Creating...' : '🚀 Create Application'}
                                </button>
                            </div>
                        </form>

                        {/* Creation Tips */}
                        <div style={{ 
                            marginTop: '3rem', 
                            padding: '1.5rem', 
                            background: 'rgba(0, 255, 255, 0.05)',
                            border: '1px solid rgba(0, 230, 255, 0.3)',
                            borderRadius: '8px'
                        }}>
                            <h3 style={{ color: '#00e6ff', marginBottom: '1rem' }}>💡 Tips for Creating Your App</h3>
                            <ul style={{ color: '#a0f0ff', lineHeight: '1.6' }}>
                                <li><strong>Development:</strong> Use http://localhost:3000/auth/callback for local testing</li>
                                <li><strong>Production:</strong> Always use HTTPS for redirect URIs in production</li>
                                <li><strong>Multiple Environments:</strong> Add separate URIs for dev, staging, and production</li>
                                <li><strong>Public Apps:</strong> Enable for SPAs, mobile apps, or any client that can't securely store secrets</li>
                                <li><strong>PKCE:</strong> Always implement PKCE (Proof Key for Code Exchange) for public applications</li>
                                <li><strong>Logo:</strong> Use a square image (recommended 512x512px) for best display</li>
                            </ul>
                        </div>
                    </div>
                )}

                {/* Quick Start Guide */}
                <div style={sectionStyles}>
                    <h2 style={{ 
                        color: '#00e6ff', 
                        marginBottom: '1.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}>
                        <span style={{
                            background: 'linear-gradient(45deg, #00aaff, #00ffff)',
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.2rem'
                        }}>🏃‍♂️</span>
                        Quick Start Guide
                    </h2>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                        <div style={{ 
                            padding: '1.5rem', 
                            background: 'rgba(0, 255, 255, 0.05)',
                            border: '1px solid rgba(0, 230, 255, 0.3)',
                            borderRadius: '8px'
                        }}>
                            <h3 style={{ color: '#00ccff', marginBottom: '1rem' }}>1️⃣ Create Your App</h3>
                            <p style={{ color: '#a0f0ff', marginBottom: '1rem' }}>
                                Register your application to get a client ID and configure redirect URIs.
                            </p>
                            <button 
                                style={buttonStyles}
                                onClick={() => {
                                    setActiveTab('create');
                                    setShowCreateForm(true);
                                    navigate('/developers/client/create');
                                }}
                            >
                                Create App
                            </button>
                        </div>

                        <div style={{ 
                            padding: '1.5rem', 
                            background: 'rgba(0, 255, 255, 0.05)',
                            border: '1px solid rgba(0, 230, 255, 0.3)',
                            borderRadius: '8px'
                        }}>
                            <h3 style={{ color: '#00ccff', marginBottom: '1rem' }}>2️⃣ Add Login Button</h3>
                            <p style={{ color: '#a0f0ff', marginBottom: '1rem' }}>
                                Add a "Login with Zenuxs" button to your application using our examples.
                            </p>
                            <CodeBlock
                                language="html"
                                code={`<button onclick="loginWithZenuxs()">
  Login with Zenuxs
</button>`}
                            />
                        </div>

                        <div style={{ 
                            padding: '1.5rem', 
                            background: 'rgba(0, 255, 255, 0.05)',
                            border: '1px solid rgba(0, 230, 255, 0.3)',
                            borderRadius: '8px'
                        }}>
                            <h3 style={{ color: '#00ccff', marginBottom: '1rem' }}>3️⃣ Handle Callback</h3>
                            <p style={{ color: '#a0f0ff', marginBottom: '1rem' }}>
                                Process the authorization code and exchange it for user information.
                            </p>
                            <CodeBlock
                                language="javascript"
                                code={`// Handle the callback
const user = await getUser(code);
console.log(user.email);`}
                            />
                        </div>
                    </div>
                </div>

                {/* Support Section */}
                <div style={sectionStyles}>
                    <h2 style={{ 
                        color: '#00e6ff', 
                        marginBottom: '1.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                    }}>
                        <span style={{
                            background: 'linear-gradient(45deg, #00aaff, #00ffff)',
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.2rem'
                        }}>🆘</span>
                        Need Help?
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ 
                                fontSize: '2rem', 
                                marginBottom: '1rem',
                                background: 'linear-gradient(45deg, #00ffff, #00aaff)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}>📚</div>
                            <h3 style={{ color: '#00ccff' }}>Documentation</h3>
                            <p style={{ color: '#a0f0ff' }}>Comprehensive guides and API reference</p>
                            <Link to="/developers" style={{ ...buttonStyles, textDecoration: 'none' }}>
                                View Docs
                            </Link>
                        </div>
                        
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ 
                                fontSize: '2rem', 
                                marginBottom: '1rem',
                                background: 'linear-gradient(45deg, #00ffff, #00aaff)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}>💬</div>
                            <h3 style={{ color: '#00ccff' }}>Community</h3>
                            <p style={{ color: '#a0f0ff' }}>Join our Discord for help and discussions</p>
                            <button 
                                style={buttonStyles}
                                onClick={() => window.open('https://discord.gg/zenuxs', '_blank')}
                            >
                                Join Discord
                            </button>
                        </div>
                        
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ 
                                fontSize: '2rem', 
                                marginBottom: '1rem',
                                background: 'linear-gradient(45deg, #00ffff, #00aaff)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent'
                            }}>📧</div>
                            <h3 style={{ color: '#00ccff' }}>Support</h3>
                            <p style={{ color: '#a0f0ff' }}>Contact our team for technical support</p>
                            <Link to="/contact" style={{ ...buttonStyles, textDecoration: 'none' }}>
                                Contact Us
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
            
            <Footer />
        </div>
    );
};

// Helper function to handle client deletion
const handleDeleteClient = async (clientId) => {
    try {
        const res = await axios.delete(`http://localhost:8000/oauth/client/${clientId}`, {
            withCredentials: true,
        });
        
        if (res.data.success) {
            // Refresh the clients list
            window.location.reload();
        }
    } catch (error) {
        console.error('Error deleting client:', error);
        alert('Error deleting application: ' + (error.response?.data?.message || error.message));
    }
};

export default Developers;