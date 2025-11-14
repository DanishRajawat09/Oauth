// Navbar.js - Flat Dark & Cyan Theme
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from "axios";

const Navbar = ({ userName = "User" }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    axios.post("http://localhost:8000/auth/logout");
  };

  const toggleProfileDropdown = () => setIsProfileOpen(!isProfileOpen);
  const handleBrandClick = () => navigate('/');

  const colors = {
    main: "#00ffff",
    hover: "#00ccff",
    dark: "#000",
    darkHover: "#001122",
    logout: "#ef4444"
  };

  const baseLinkStyle = {
    color: colors.main,
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '0.25rem',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  };

  const navLinks = [
    { name: 'Developers', to: '/developers', icon: 'fas fa-code' },
    { name: 'Contact', to: '/contact', icon: 'fas fa-envelope' },
    { name: 'Discord', to: 'https://discord.zenuxs.xyz', icon: 'fas fa-cog' },
  ];

  const profileLinks = [
    { name: 'Profile', to: '/account', icon: 'fas fa-user-circle' },
    { name: 'Logout', action: handleLogout, icon: 'fas fa-sign-out-alt', isLogout: true },
  ];

  const hoverStyle = (isLogout) => ({
    backgroundColor: isLogout ? 'rgba(239, 68, 68, 0.1)' : 'rgba(0, 255, 255, 0.1)',
    color: isLogout ? colors.logout : colors.hover,
    paddingLeft: '1.25rem',
  });

  const navbarStyles = {
    backgroundColor: colors.dark,
    padding: '1rem 0',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    borderBottom: `1px solid ${colors.main}`,
    width: '100%',
  };

  const navContainerStyles = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  };

  const navBrandStyles = {
    fontSize: isMobile ? '1.25rem' : '1.5rem',
    fontWeight: 'bold',
    color: colors.main,
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    cursor: 'pointer'
  };

  const profileBtnStyles = {
    width: "50px",
    height: "50px",
    background: colors.darkHover,
    border: '2px solid transparent',
    color: colors.main,
    fontSize: '1.25rem',
    cursor: 'pointer',
    borderRadius: '50%',
    transition: 'all 0.2s ease',
  };

  const dropdownMenuStyles = {
    position: 'absolute',
    right: 0,
    top: '110%',
    backgroundColor: colors.dark,
    border: `1px solid ${colors.main}`,
    borderRadius: '0.5rem',
    minWidth: '180px',
    display: isProfileOpen ? 'block' : 'none',
    zIndex: 9999
  };

  return (
    <nav style={navbarStyles}>
      <div style={navContainerStyles}>
        <div
          style={navBrandStyles}
          onClick={handleBrandClick}
          onMouseEnter={e => e.target.style.color = colors.hover}
          onMouseLeave={e => e.target.style.color = colors.main}
        >
          <i className="fas fa-user-shield" style={{ fontSize: isMobile ? '1.5rem' : '1.75rem' }}></i>
          Zenuxs Accounts
        </div>

        {!isMobile && (
          <ul style={{ display: 'flex', listStyle: 'none', gap: '2rem', alignItems: 'center' }}>
            {navLinks.map((link, i) => (
              <li key={i}>
                <Link
                  to={link.to}
                  style={baseLinkStyle}
                  onMouseEnter={e => Object.assign(e.target.style, { color: colors.hover, backgroundColor: colors.darkHover })}
                  onMouseLeave={e => Object.assign(e.target.style, { color: colors.main, backgroundColor: 'transparent' })}
                >
                  <i className={link.icon}></i> {link.name}
                </Link>
              </li>
            ))}

            {/* Profile Button + Dropdown */}
            <li style={{ position: 'relative' }} ref={dropdownRef}>
              <button
                style={profileBtnStyles}
                onClick={toggleProfileDropdown}
                onMouseEnter={e => e.target.style.borderColor = colors.main}
                onMouseLeave={e => e.target.style.borderColor = 'transparent'}
              >
                <i className="fas fa-user"></i>
              </button>

              <div style={dropdownMenuStyles}>
                <div style={{ padding: '0.75rem 1rem', borderBottom: `1px solid ${colors.main}`, color: colors.main, fontWeight: 600 }}>
                  Hello, {userName}
                </div>
                {profileLinks.map((link, i) => (
                  link.isLogout ? (
                    <button
                      key={i}
                      onClick={link.action}
                      style={{ ...baseLinkStyle, fontFamily: 'inherit', borderBottom: '1px solid rgba(0,255,255,0.2)' }}
                      onMouseEnter={e => Object.assign(e.target.style, hoverStyle(true))}
                      onMouseLeave={e => Object.assign(e.target.style, baseLinkStyle)}
                    >
                      <i className={link.icon}></i> {link.name}
                    </button>
                  ) : (
                    <Link
                      key={i}
                      to={link.to}
                      style={{ ...baseLinkStyle, borderBottom: '1px solid rgba(0,255,255,0.2)' }}
                      onClick={() => setIsProfileOpen(false)}
                      onMouseEnter={e => Object.assign(e.target.style, hoverStyle(false))}
                      onMouseLeave={e => Object.assign(e.target.style, baseLinkStyle)}
                    >
                      <i className={link.icon}></i> {link.name}
                    </Link>
                  )
                ))}
              </div>
            </li>
          </ul>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
