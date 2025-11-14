// AccountDetails.js - Updated to work without Layout component
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./AccountDetails.css";

const AccountDetails = () => {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserDetails = async () => {
            try {
                const res = await axios.get("http://localhost:8000/user/data", {
                    withCredentials: true,
                });
                
                if (res.data.success && res.data.userData) {
                    setUser(res.data.userData);
                } else {
                    navigate("/login");
                }
            } catch (err) {
                console.error("Error fetching user data:", err);
                navigate("/login");
            }
        };

        fetchUserDetails();
    }, [navigate]);

    if (!user) {
        return (
            <div className="app-layout">
                <Navbar />
                <div className="main-content">
                    <div className="account-loading">
                        <p>Loading account details...</p>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="app-layout">
            <Navbar userName={user.name} />
            
            <main className="main-content">
                <div className="account-container">
                    <div className="account-card">
                        <h1>Account Details</h1>
                        
                        <div className="detail-row">
                            <span className="label">Full Name:</span>
                            <span>{user.name}</span>
                        </div>
                        
                        <div className="detail-row">
                            <span className="label">Username:</span>
                            <span>{user.username}</span>
                        </div>
                        
                        <div className="detail-row">
                            <span className="label">Email:</span>
                            <span>{user.email}</span>
                        </div>
                        
                        <div className="detail-row">
                            <span className="label">Account Status:</span>
                            <span className={user.verified ? "verified" : "unverified"}>
                                {user.verified ? "✓ Verified" : "⚠ Not Verified"}
                            </span>
                        </div>
                        
                        <div className="detail-row">
                            <span className="label">Role:</span>
                            <span className={user.admin ? "admin" : "user"}>
                                {user.admin ? "🛡 Admin" : "👤 User"}
                            </span>
                        </div>
                    </div>
                </div>
            </main>
            
            <Footer />
        </div>
    );
};

export default AccountDetails;