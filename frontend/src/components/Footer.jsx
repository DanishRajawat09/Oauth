import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-content">
                    <div className="footer-section">
                        <h3>Zenuxs Accounts</h3>
                        <p>
                            Your trusted account management platform. Secure, reliable, 
                            and designed with you in mind.
                        </p>
                        <div className="social-links">
                            <a href="https://discord.gg/zenuxs" target="_blank" rel="noopener noreferrer">
                                <i className="fab fa-discord"></i>
                            </a>
                            <a href="https://instagram.com/zenuxs" target="_blank" rel="noopener noreferrer">
                                <i className="fab fa-instagram"></i>
                            </a>
                            <a href="https://twitter.com/zenuxs" target="_blank" rel="noopener noreferrer">
                                <i className="fab fa-twitter"></i>
                            </a>
                            <a href="https://github.com/zenuxs" target="_blank" rel="noopener noreferrer">
                                <i className="fab fa-github"></i>
                            </a>
                        </div>
                    </div>

                    <div className="footer-section">
                        <h3>Quick Links</h3>
                        <ul className="footer-links">
                            <li><Link to="/developers">Developers</Link></li>
                            <li><Link to="/contact">Contact Us</Link></li>
                            <li><Link to="/setup">Setup Guide</Link></li>
                            <li><Link to="/profile">My Profile</Link></li>
                        </ul>
                    </div>

                    <div className="footer-section">
                        <h3>Support</h3>
                        <ul className="footer-links">
                            <li><Link to="/help">Help Center</Link></li>
                            <li><Link to="/docs">Documentation</Link></li>
                            <li><Link to="/status">System Status</Link></li>
                            <li><Link to="/feedback">Feedback</Link></li>
                        </ul>
                    </div>

                    <div className="footer-section">
                        <h3>Legal</h3>
                        <ul className="footer-links">
                            <li><Link to="/privacy">Privacy Policy</Link></li>
                            <li><Link to="/terms">Terms of Service</Link></li>
                            <li><Link to="/cookies">Cookie Policy</Link></li>
                            <li><Link to="/security">Security</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>&copy; {currentYear} Zenuxs Accounts. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;