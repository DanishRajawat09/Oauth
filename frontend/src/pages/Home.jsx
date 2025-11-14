import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import axios from 'axios';
import './Home.css';

const Home = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [resendStatus, setResendStatus] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const checkAuthStatus = async () => {
            try {
                const res = await axios.get("http://localhost:8000/user/data", {
                    withCredentials: true,
                });
                
                if (res.data.success && res.data.userData) {
                    setUser(res.data.userData);
                    setIsLoggedIn(true);
                } else {
                    setIsLoggedIn(false);
                }
            } catch (err) {
                console.log("User not logged in");
                setIsLoggedIn(false);
            } finally {
                setLoading(false);
            }
        };

        checkAuthStatus();
    }, []);

    const handleLogin = () => navigate('/login');
    const handleVerify = () => navigate('/verify');
    const handleSignup = () => navigate('/signup');
    
    const handleResendVerification = async () => {
        if (!user?.email) return;
        
        setResendStatus('sending');
        try {
            await axios.post("http://localhost:8000/user/resend-verification", 
                { email: user.email },
                { withCredentials: true }
            );
            setResendStatus('success');
        } catch (err) {
            console.error("Resend failed:", err);
            setResendStatus('error');
        }
    };

    if (loading) {
        return (
            <div className="home-container">
                <Navbar />
                <div className="main-content">
                    <div className="loading-container">
                        <div style={{ textAlign: 'center' }}>
                            <div className="loading-spinner">🌀</div>
                            <p>Loading...</p>
                        </div>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="home-container">
            <Navbar userName={user?.name} />
            
            <main className="main-content">
                {/* Hero Section */}
                <section className="hero-section">
                    <h1 className="hero-title">Welcome to Zenuxs Accounts</h1>
                    <p className="hero-subtitle">
                        Your secure and reliable account management platform
                    </p>
                </section>

                {/* Status Section */}
                {!isLoggedIn ? (
                    <div className="error-card card-base">
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔒</div>
                        <h2 style={{ color: '#ff6666', marginBottom: '1rem' }}>Not Logged In</h2>
                        <p style={{ color: '#ffaaaa', marginBottom: '2rem' }}>
                            Please log in to access your account and enjoy all features.
                        </p>
                        <div className="button-group">
                            <button 
                                className="primary-button button-base"
                                onClick={handleLogin}
                            >
                                Login Now
                            </button>
                            <button 
                                className="secondary-button button-base"
                                onClick={handleSignup}
                            >
                                Sign Up
                            </button>
                        </div>
                    </div>
                ) : !user?.verified ? (
                    <div className="warning-card card-base">
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
                        <h2 style={{ color: '#ffcc66', marginBottom: '1rem' }}>Account Not Verified</h2>
                        <p style={{ color: '#ffddaa', marginBottom: '2rem' }}>
                            Hi {user.name}! Your account is not verified yet. Please verify your email to access all features.
                        </p>
                        
                        <div className="button-group">
                            <button 
                                className="primary-button button-base"
                                style={{ background: 'linear-gradient(135deg, #ffaa00, #ff8800)' }}
                                onClick={handleVerify}
                            >
                                Verify Account
                            </button>
                            
                            <button 
                                className="warning-button button-base"
                                onClick={handleResendVerification}
                                disabled={resendStatus === 'sending'}
                            >
                                {resendStatus === 'sending' ? 'Sending...' : 'Resend Email'}
                            </button>
                        </div>
                        
                        {resendStatus === 'success' && (
                            <p style={{ color: '#66ff66', marginTop: '1rem' }}>
                                Verification email sent successfully!
                            </p>
                        )}
                        {resendStatus === 'error' && (
                            <p style={{ color: '#ff6666', marginTop: '1rem' }}>
                                Failed to send verification email. Please try again.
                            </p>
                        )}
                    </div>
                ) : (
                    <div className="status-card card-base">
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
                        <h2 style={{ color: '#66ffaa', marginBottom: '1rem' }}>Welcome Back, {user.name}!</h2>
                        <p style={{ color: '#aaffdd', marginBottom: '1rem' }}>
                            Your account is verified and ready to use.
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                            <span style={{ color: '#00ffff', fontSize: '0.9rem' }}>
                                📧 {user.email}
                            </span>
                            <span style={{ color: '#00ffff', fontSize: '0.9rem' }}>
                                👤 @{user.username}
                            </span>
                            {user.admin && (
                                <span style={{ color: '#ff6600', fontSize: '0.9rem' }}>
                                    🛡️ Admin
                                </span>
                            )}
                        </div>
                        
                        <button 
                            className="secondary-button button-base"
                            onClick={() => navigate('/account')}
                            style={{ marginTop: '1rem' }}
                        >
                            Go to Account
                        </button>
                    </div>
                )}

                {/* Quick Links Section */}
                <section className="quick-links">
                    <Link 
                        to="/profile" 
                        className="link-card"
                    >
                        <div className="icon">👤</div>
                        <h3 className="link-title">My Profile</h3>
                        <p className="link-desc">View and edit your account information</p>
                    </Link>

                    <Link 
                        to="/developers" 
                        className="link-card"
                    >
                        <div className="icon">👨‍💻</div>
                        <h3 className="link-title">Developers</h3>
                        <p className="link-desc">API documentation and developer resources</p>
                    </Link>

                    <Link 
                        to="/setup" 
                        className="link-card"
                    >
                        <div className="icon">⚙️</div>
                        <h3 className="link-title">Setup Guide</h3>
                        <p className="link-desc">Step-by-step setup instructions</p>
                    </Link>

                    <Link 
                        to="/contact" 
                        className="link-card"
                    >
                        <div className="icon">📞</div>
                        <h3 className="link-title">Contact Us</h3>
                        <p className="link-desc">Get help and support from our team</p>
                    </Link>

                    {isLoggedIn && (
                        <Link 
                            to="/account" 
                            className="link-card"
                        >
                            <div className="icon">📊</div>
                            <h3 className="link-title">Account Details</h3>
                            <p className="link-desc">View detailed account information</p>
                        </Link>
                    )}

                    <div 
                        className="link-card"
                        onClick={() => window.open('https://discord.gg/zenuxs', '_blank')}
                    >
                        <div className="icon">💬</div>
                        <h3 className="link-title">Community</h3>
                        <p className="link-desc">Join our Discord community</p>
                    </div>
                </section>

                {/* Features Section */}
                <section className="features-section">
                    <h2 className="features-title">
                        Why Choose Zenuxs Accounts?
                    </h2>
                    <div className="features-grid">
                        <div className="feature-item">
                            <div className="feature-icon">🔐</div>
                            <h3 className="feature-title">Secure</h3>
                            <p className="feature-desc">
                                Enterprise-grade security for your accounts
                            </p>
                        </div>
                        <div className="feature-item">
                            <div className="feature-icon">⚡</div>
                            <h3 className="feature-title">Fast</h3>
                            <p className="feature-desc">
                                Lightning-fast performance and response times
                            </p>
                        </div>
                        <div className="feature-item">
                            <div className="feature-icon">🌟</div>
                            <h3 className="feature-title">Reliable</h3>
                            <p className="feature-desc">
                                99.9% uptime guarantee with 24/7 monitoring
                            </p>
                        </div>
                    </div>
                </section>
            </main>
            
            <Footer />
        </div>
    );
};

export default Home;