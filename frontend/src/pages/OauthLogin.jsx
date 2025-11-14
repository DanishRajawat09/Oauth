import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const OAuthIntermediary = () => {
    const [user, setUser] = useState(null);
    const [client, setClient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    // OAuth parameters from URL (now in plain text)
    const clientId = searchParams.get('client_id');
    const redirectUri = searchParams.get('redirect_uri');
    const scope = searchParams.get('scope');
    const state = searchParams.get('state');
    const codeChallenge = searchParams.get('code_challenge');
    const codeChallengeMethod = searchParams.get('code_challenge_method');
    const clientName = searchParams.get('client_name');
    const clientLogo = searchParams.get('client_logo');

    useEffect(() => {
        const initializeOAuth = async () => {
            try {
                // Validate required parameters
                if (!clientId || !redirectUri) {
                    setError('Invalid OAuth request - missing required parameters');
                    setLoading(false);
                    return;
                }

                // Check if user is logged in (mock for demo)
                // In real implementation, check authentication status
                const mockUser = {
                    _id: 'demo-user-id',
                    name: 'Demo User',
                    username: 'demo',
                    email: 'demo@example.com',
                    avatar: null
                };

                if (!mockUser) {
                    // Redirect to login
                    const loginUrl = new URL('/login', window.location.origin);
                    loginUrl.searchParams.set('redirect', window.location.pathname + window.location.search);
                    window.location.href = loginUrl.toString();
                    return;
                }

                setUser(mockUser);

                // Set client information (from URL params or defaults)
                setClient({
                    clientId: clientId,
                    name: clientName || 'Unknown Application',
                    logo: clientLogo || null
                });

            } catch (err) {
                console.error('OAuth initialization error:', err);
                setError('Failed to load authentication information');
            } finally {
                setLoading(false);
            }
        };

        initializeOAuth();
    }, [clientId, redirectUri, scope, state, clientName, clientLogo]);

    const handleConsent = async (action) => {
        if (processing) return;
        setProcessing(true);

        try {
            if (action === 'deny') {
                // Build denial URL and redirect test client
                const denialUrl = new URL(redirectUri);
                denialUrl.searchParams.set('error', 'access_denied');
                denialUrl.searchParams.set('error_description', 'User denied authorization');
                if (state) denialUrl.searchParams.set('state', state);
                
                // Redirect back to test client with error
                window.location.href = denialUrl.toString();
                return;
            }

            // For approval, call backend to generate auth code
            const response = await fetch('http://localhost:8000/oauth/authorize/decision', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include', // Include cookies for authentication
                body: JSON.stringify({
                    client_id: clientId,
                    redirect_uri: redirectUri,
                    scope: scope || 'openid',
                    state: state,
                    code_challenge: codeChallenge,
                    code_challenge_method: codeChallengeMethod,
                    action: 'approve'
                })
            });

            if (!response.ok) {
                throw new Error('Failed to process authorization');
            }

            const result = await response.json();
            
            if (result.redirect_url) {
                console.log('Backend generated callback URL:', result.redirect_url);
                
                // Parse the callback URL to extract plain text parameters
                const callbackUrl = new URL(result.redirect_url);
                const authCode = callbackUrl.searchParams.get('code');
                const returnedScope = callbackUrl.searchParams.get('scope');
                const returnedState = callbackUrl.searchParams.get('state');

                console.log('Extracted parameters:', {
                    code: authCode,
                    scope: returnedScope,
                    state: returnedState
                });

                // Create new clean URL for test client with plain text data
                const testClientUrl = new URL(redirectUri);
                testClientUrl.searchParams.set('code', authCode);
                testClientUrl.searchParams.set('scope', returnedScope || scope || 'openid');
                testClientUrl.searchParams.set('client_id', clientId);
                if (returnedState) testClientUrl.searchParams.set('state', returnedState);

                console.log('Redirecting test client to:', testClientUrl.toString());

                // Redirect to test client with plain text parameters
                window.location.href = testClientUrl.toString();
            } else {
                throw new Error('No redirect URL received from backend');
            }

        } catch (err) {
            console.error('Consent error:', err);
            setError('Failed to process authorization request');
            setProcessing(false);
        }
    };

    const parseScopes = (scopeString) => {
        if (!scopeString) return [];
        return scopeString.split(' ').filter(s => s.trim());
    };

    const getScopeDescription = (scope) => {
        const descriptions = {
            'openid': {
                icon: '🆔',
                title: 'Basic Identity',
                description: 'Confirm your identity with this application'
            },
            'email': {
                icon: '📧',
                title: 'Email Address',
                description: 'Access your email address and verification status'
            },
            'profile': {
                icon: '👤',
                title: 'Profile Information',
                description: 'Access your name, username, and profile picture'
            },
            'name': {
                icon: '🏷️',
                title: 'Full Name',
                description: 'Access your full name information'
            },
            'phone': {
                icon: '📱',
                title: 'Phone Number',
                description: 'Access your phone number'
            },
            'address': {
                icon: '🏠',
                title: 'Address Information',
                description: 'Access your address details'
            }
        };
        return descriptions[scope] || {
            icon: '🔐',
            title: scope,
            description: `Access ${scope} information`
        };
    };

    // Styling (same as before)
    const containerStyles = {
        minHeight: '100vh',
        backgroundColor: '#000000',
        color: '#00ffff',
        display: 'flex',
        flexDirection: 'column'
    };

    const mainContentStyles = {
        flex: 1,
        padding: '2rem 1rem',
        maxWidth: '600px',
        margin: '0 auto',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    };

    const cardStyles = {
        background: 'linear-gradient(135deg, #001122, #002233)',
        border: '2px solid #00ffff',
        borderRadius: '16px',
        padding: '2.5rem',
        boxShadow: '0 8px 32px rgba(0, 255, 255, 0.2)',
        width: '100%',
        maxWidth: '500px'
    };

    const buttonStyles = {
        background: 'linear-gradient(135deg, #00ffff, #00ccff)',
        color: '#000000',
        border: 'none',
        padding: '1rem 2rem',
        borderRadius: '8px',
        fontSize: '1rem',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        flex: 1,
        margin: '0 0.5rem'
    };

    const denyButtonStyles = {
        ...buttonStyles,
        background: 'transparent',
        color: '#ff6666',
        border: '2px solid #ff6666'
    };

    if (loading) {
        return (
            <div style={containerStyles}>
                <div style={mainContentStyles}>
                    <div style={cardStyles}>
                        <div style={{ textAlign: 'center', padding: '3rem' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚡</div>
                            <h2 style={{ color: '#00ffff', marginBottom: '1rem' }}>Loading Authorization</h2>
                            <p style={{ color: '#88ffff' }}>Preparing your authentication request...</p>
                            <p style={{ color: '#66ffaa', fontSize: '0.8rem', marginTop: '1rem' }}>
                                🔓 Processing plain text OAuth parameters
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={containerStyles}>
                <div style={mainContentStyles}>
                    <div style={cardStyles}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem', color: '#ff6666' }}>❌</div>
                            <h2 style={{ color: '#ff6666', marginBottom: '1rem' }}>Authorization Error</h2>
                            <p style={{ color: '#ffaaaa', marginBottom: '2rem' }}>{error}</p>
                            <button 
                                style={buttonStyles}
                                onClick={() => navigate('/')}
                            >
                                🏠 Return Home
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const requestedScopes = parseScopes(scope);

    return (
        <div style={containerStyles}>
            <div style={mainContentStyles}>
                <div style={cardStyles}>
                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid rgba(0, 255, 255, 0.3)' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🔓</div>
                        <h1 style={{ 
                            color: '#00ffff', 
                            fontSize: '1.8rem', 
                            marginBottom: '0.5rem',
                            background: 'linear-gradient(45deg, #00ffff, #00ccff)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                        }}>
                            Authorize Application
                        </h1>
                        <p style={{ color: '#88ffff', fontSize: '0.9rem' }}>
                            An application is requesting access to your account
                        </p>
                        <p style={{ color: '#66ffaa', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                            🔓 Plain text OAuth flow (secure intermediary)
                        </p>
                    </div>

                    {/* Application Information */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        marginBottom: '1.5rem',
                        padding: '1rem',
                        background: 'rgba(0, 255, 255, 0.05)',
                        border: '1px solid rgba(0, 255, 255, 0.2)',
                        borderRadius: '8px'
                    }}>
                        <div style={{ marginRight: '1rem' }}>
                            {client?.logo ? (
                                <img 
                                    src={client.logo} 
                                    alt={client.name}
                                    style={{ 
                                        width: '48px', 
                                        height: '48px', 
                                        borderRadius: '8px',
                                        border: '1px solid rgba(0, 255, 255, 0.3)'
                                    }}
                                />
                            ) : (
                                <div style={{ 
                                    width: '48px', 
                                    height: '48px', 
                                    background: 'linear-gradient(135deg, #00ffff, #00ccff)',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.5rem',
                                    color: '#000000'
                                }}>
                                    📱
                                </div>
                            )}
                        </div>
                        <div style={{ flex: 1 }}>
                            <h3 style={{ color: '#00ffff', margin: '0 0 0.5rem 0' }}>
                                {client?.name || 'Unknown Application'}
                            </h3>
                            <p style={{ color: '#88ffff', fontSize: '0.9rem', margin: 0 }}>
                                wants to access your account
                            </p>
                            <p style={{ color: '#66ffaa', fontSize: '0.8rem', margin: '0.5rem 0 0 0' }}>
                                Client ID: {clientId}
                            </p>
                        </div>
                    </div>

                    {/* User Information */}
                    {user && (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            marginBottom: '2rem',
                            padding: '1rem',
                            background: 'rgba(0, 17, 34, 0.5)',
                            border: '1px solid rgba(0, 255, 255, 0.3)',
                            borderRadius: '8px'
                        }}>
                            <div style={{ marginRight: '1rem' }}>
                                {user?.avatar ? (
                                    <img 
                                        src={user.avatar} 
                                        alt={user.name}
                                        style={{ 
                                            width: '40px', 
                                            height: '40px', 
                                            borderRadius: '50%',
                                            border: '2px solid #00ffff'
                                        }}
                                    />
                                ) : (
                                    <div style={{ 
                                        width: '40px', 
                                        height: '40px', 
                                        background: 'linear-gradient(135deg, #00ffff, #00ccff)',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '1.2rem',
                                        color: '#000000',
                                        fontWeight: 'bold'
                                    }}>
                                        {user?.name?.charAt(0)?.toUpperCase() || '👤'}
                                    </div>
                                )}
                            </div>
                            <div style={{ flex: 1 }}>
                                <h4 style={{ color: '#00ffff', margin: '0 0 0.25rem 0' }}>Signed in as</h4>
                                <p style={{ color: '#88ffff', margin: '0 0 0.25rem 0', fontWeight: '600' }}>{user?.name}</p>
                                <p style={{ color: '#66ffaa', fontSize: '0.85rem', margin: 0 }}>
                                    @{user?.username} • {user?.email}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Permissions Section */}
                    <div style={{ marginBottom: '2rem' }}>
                        <h3 style={{ color: '#00ffff', marginBottom: '1rem', textAlign: 'center' }}>
                            This application will receive access to:
                        </h3>
                        
                        {requestedScopes.length > 0 ? (
                            <div>
                                {requestedScopes.map(scopeItem => {
                                    const scopeInfo = getScopeDescription(scopeItem);
                                    return (
                                        <div key={scopeItem} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            padding: '1rem',
                                            marginBottom: '0.5rem',
                                            background: 'rgba(0, 255, 255, 0.05)',
                                            border: '1px solid rgba(0, 255, 255, 0.2)',
                                            borderRadius: '8px'
                                        }}>
                                            <div style={{ 
                                                fontSize: '1.5rem', 
                                                marginRight: '1rem',
                                                background: 'rgba(0, 255, 255, 0.1)',
                                                padding: '0.5rem',
                                                borderRadius: '8px'
                                            }}>
                                                {scopeInfo.icon}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <h4 style={{ color: '#00ffff', margin: '0 0 0.25rem 0' }}>
                                                    {scopeInfo.title}
                                                </h4>
                                                <p style={{ color: '#88ffff', margin: 0, fontSize: '0.9rem' }}>
                                                    {scopeInfo.description}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '1rem',
                                marginBottom: '0.5rem',
                                background: 'rgba(0, 255, 255, 0.05)',
                                border: '1px solid rgba(0, 255, 255, 0.2)',
                                borderRadius: '8px'
                            }}>
                                <div style={{ 
                                    fontSize: '1.5rem', 
                                    marginRight: '1rem',
                                    background: 'rgba(0, 255, 255, 0.1)',
                                    padding: '0.5rem',
                                    borderRadius: '8px'
                                }}>
                                    🆔
                                </div>
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ color: '#00ffff', margin: '0 0 0.25rem 0' }}>
                                        Basic Identity
                                    </h4>
                                    <p style={{ color: '#88ffff', margin: 0, fontSize: '0.9rem' }}>
                                        Confirm your identity with this application
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Security Notice */}
                    <div style={{
                        padding: '1rem',
                        marginBottom: '2rem',
                        background: 'rgba(255, 193, 7, 0.1)',
                        border: '1px solid rgba(255, 193, 7, 0.3)',
                        borderRadius: '8px'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <div style={{ fontSize: '1.2rem', marginRight: '0.5rem' }}>⚠️</div>
                            <h4 style={{ color: '#ffc107', margin: 0 }}>Security Notice</h4>
                        </div>
                        <p style={{ color: '#ffecb3', fontSize: '0.9rem', margin: 0 }}>
                            This intermediary service securely handles the OAuth flow. Your credentials are never shared with the test client directly.
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button
                            style={denyButtonStyles}
                            onClick={() => handleConsent('deny')}
                            disabled={processing}
                        >
                            {processing ? '⏳ Processing...' : '❌ Cancel'}
                        </button>
                        
                        <button
                            style={{
                                ...buttonStyles,
                                opacity: processing ? 0.6 : 1,
                                cursor: processing ? 'not-allowed' : 'pointer'
                            }}
                            onClick={() => handleConsent('approve')}
                            disabled={processing}
                        >
                            {processing ? '⏳ Authorizing...' : '✅ Authorize'}
                        </button>
                    </div>

                    {/* Debug Info (remove in production) */}
                    {process.env.NODE_ENV === 'development' && (
                        <div style={{
                            marginTop: '2rem',
                            padding: '1rem',
                            background: 'rgba(0, 0, 0, 0.3)',
                            border: '1px solid rgba(128, 128, 128, 0.3)',
                            borderRadius: '8px',
                            fontSize: '0.8rem'
                        }}>
                            <h5 style={{ color: '#888', margin: '0 0 0.5rem 0' }}>Debug Info:</h5>
                            <p style={{ color: '#888', margin: 0, fontFamily: 'monospace' }}>
                                Client ID: {clientId}<br/>
                                Redirect URI: {redirectUri}<br/>
                                Scope: {scope}<br/>
                                State: {state}<br/>
                                Challenge: {codeChallenge ? 'Present' : 'None'}<br/>
                                Flow Type: Plain Text (No Encryption)
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OAuthIntermediary;