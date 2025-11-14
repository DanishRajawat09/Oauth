import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./MyClients.css";

const MyClients = () => {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchClients = async () => {
            try {
                setLoading(true);
                setError(null);
                
                console.log("🔍 Fetching clients...");
                
                const res = await axios.get("http://localhost:8000/oauth/clients/my", {
                    withCredentials: true,
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

                console.log("📋 Full API Response:", res);
                console.log("📊 Response Data:", res.data);
                console.log("✅ Response Status:", res.status);

                if (res.data.success) {
                    console.log("🎯 Clients Array:", res.data.clients);
                    console.log("📏 Clients Length:", res.data.clients?.length);
                    
                    if (Array.isArray(res.data.clients)) {
                        setClients(res.data.clients);
                        console.log("✅ Clients set successfully");
                    } else {
                        console.error("❌ Clients is not an array:", typeof res.data.clients);
                        setError("Invalid data format received from server");
                        toast.error("Invalid data format received from server");
                    }
                } else {
                    console.error("❌ API returned success: false");
                    const message = res.data.message || "Failed to load clients";
                    setError(message);
                    toast.error(message);
                }
            } catch (err) {
                console.error("💥 Fetch Error:", err);
                console.error("📋 Error Response:", err.response);
                console.error("📊 Error Data:", err.response?.data);
                console.error("🔢 Error Status:", err.response?.status);
                
                const message = err.response?.data?.message || err.message || "Server error";
                setError(message);
                toast.error(message);
                
                // If unauthorized, redirect to login
                if (err.response?.status === 401) {
                    console.log("🔑 Unauthorized - redirecting to login");
                    navigate("/login");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchClients();
    }, [navigate]);

    const handleClick = (client) => {
        console.log("🖱️ Client clicked:", client);
        
        // Use clientId if available, otherwise use _id
        const identifier = client.clientId || client._id;
        console.log("🔗 Navigating to:", `/developer/clients/${identifier}`);
        
        navigate(`/developer/clients/${identifier}`);
    };

    // Show loading state
    if (loading) {
        return (
            <div className="my-clients-main">
                <div className="header-row">
                    <h1>My Clients</h1>
                </div>
                <div className="loading">Loading clients...</div>
            </div>
        );
    }

    // Show error state
    if (error) {
        return (
            <div className="my-clients-main">
                <div className="header-row">
                    <h1>My Clients</h1>
                    <button
                        className="create-btn"
                        onClick={() => navigate("/developer/client/create")}
                    >
                        + Create New Client
                    </button>
                </div>
                <div className="error-message">
                    <p>Error: {error}</p>
                    <button onClick={() => window.location.reload()}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="my-clients-main">
            <div className="header-row">
                <h1>My Clients</h1>
                <button
                    className="create-btn"
                    onClick={() => navigate("/developer/client/create")}
                >
                    + Create New Client
                </button>
            </div>

            <div className="clients-grid">
                {clients.length > 0 ? (
                    clients.map((client) => {
                        console.log("🎨 Rendering client:", client);
                        return (
                            <div
                                key={client._id || client.clientId}
                                className="client-card"
                                onClick={() => handleClick(client)}
                            >
                                <div className="client-logo">
                                    {client.logo ? (
                                        <img 
                                            src={client.logo} 
                                            alt={client.name}
                                            onError={(e) => {
                                                console.log("🖼️ Image failed to load:", client.logo);
                                                e.target.style.display = 'none';
                                            }}
                                        />
                                    ) : (
                                        <div className="placeholder-logo">
                                            {client.name?.charAt(0)?.toUpperCase() || "?"}
                                        </div>
                                    )}
                                </div>
                                <div className="client-info">
                                    <h3>{client.name || "Unnamed Client"}</h3>
                                    <p className="client-id">Client ID: {client.clientId}</p>
                                    <p>{client.description || "No description provided"}</p>
                                    <div className="card-footer">
                                        <span
                                            className={`tag ${client.isPublic ? "public" : "confidential"}`}
                                        >
                                            {client.isPublic ? "Public" : "Confidential"}
                                        </span>
                                        <span className="redirect-count">
                                            {(client.redirectUris?.length || 0)} Redirects
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="empty-state">
                        <p className="empty-text">No OAuth clients found.</p>
                        <p className="empty-subtext">Create your first OAuth client to get started.</p>
                        <button
                            className="create-btn-empty"
                            onClick={() => navigate("/developer/client/create")}
                        >
                            Create Your First Client
                        </button>
                    </div>
                )}
            </div>
            
            {/* Debug info - remove this in production */}
            {/* <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#f5f5f5', fontSize: '12px' }}>
                <strong>Debug Info:</strong>
                <br />Total Clients: {clients.length}
                <br />Loading: {loading.toString()}
                <br />Error: {error || 'None'}
                {clients.length > 0 && (
                    <>
                        <br />First Client: {JSON.stringify(clients[0], null, 2)}
                    </>
                )}
            </div> */}
        </div>
    );
};

export default MyClients;