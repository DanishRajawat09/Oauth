import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "./CreateClient.css";

const CreateClient = () => {
    const [name, setName] = useState("");
    const [redirectUris, setRedirectUris] = useState("");
    const [logo, setLogo] = useState("");
    const [isPublic, setIsPublic] = useState(false);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (loading) return;
        
        console.log("Form submitted - starting validation");
        
        // Validation
        if (!name.trim()) {
            console.error("Validation failed: Client name is required");
            toast.error("Client name is required");
            return;
        }
        
        if (!redirectUris.trim()) {
            console.error("Validation failed: At least one redirect URI is required");
            toast.error("At least one redirect URI is required");
            return;
        }
        
        if (!logo.trim()) {
            console.error("Validation failed: Logo URL is required");
            toast.error("Logo URL is required");
            return;
        }

        // Process redirect URIs
        const redirectArray = redirectUris
            .split(",")
            .map(url => url.trim())
            .filter(url => url);

        // Validate URLs
        const isValidUrl = (url) => {
            try {
                new URL(url);
                return true;
            } catch {
                return false;
            }
        };

        if (!redirectArray.every(isValidUrl)) {
            console.error("Validation failed: Invalid redirect URIs");
            toast.error("Please enter valid URLs for redirect URIs");
            return;
        }
        
        if (!isValidUrl(logo)) {
            console.error("Validation failed: Invalid logo URL");
            toast.error("Please enter a valid logo URL");
            return;
        }

        setLoading(true);
        console.log("Validation passed - making API request");
        
        try {
            const apiUrl = `http://localhost:8000/oauth/clients/register`;
            console.log("API endpoint:", apiUrl);
            
            const payload = {
                name,
                redirectUris: redirectArray,
                logo,
                isPublic
            };
            
            console.log("Request payload:", payload);
            
            const res = await axios.post(
                apiUrl,
                payload,
                { 
                    withCredentials: true,
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );

            console.log("API response:", res);
            
            if (res.data.success && res.data.client?._id) {
                console.log("Client created successfully, navigating to:", `/clients/${res.data.client._id}`);
                toast.success("Client registered successfully!");
                navigate(`/clients/${res.data.client._id}`);
            } else {
                console.error("API response indicates failure:", res.data.message);
                toast.error(res.data.message || "Failed to register client");
            }
        } catch (err) {
            console.error("API error:", err);
            
            const errorMessage = err.response?.data?.message || 
                                err.message || 
                                "Server error";
            
            console.error("Full error details:", err.response?.data);
            toast.error(errorMessage);
        } finally {
            setLoading(false);
            console.log("Request completed");
        }
    };

    return (
        <div className="create-client-main">
            <div className="create-client-box">
                <h1>Create OAuth Client</h1>
                <form onSubmit={handleSubmit} className="input-group">
                    <input
                        type="text"
                        placeholder="Client Name *"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={loading}
                        data-testid="client-name-input"
                    />
                    <input
                        type="text"
                        placeholder="Redirect URIs (comma separated) *"
                        value={redirectUris}
                        onChange={(e) => setRedirectUris(e.target.value)}
                        disabled={loading}
                        data-testid="redirect-uris-input"
                    />
                    <input
                        type="text"
                        placeholder="Logo URL *"
                        value={logo}
                        onChange={(e) => setLogo(e.target.value)}
                        disabled={loading}
                        data-testid="logo-url-input"
                    />
                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            checked={isPublic}
                            onChange={(e) => setIsPublic(e.target.checked)}
                            disabled={loading}
                            data-testid="public-client-checkbox"
                        />
                        Public Client
                    </label>
                    <button 
                        type="submit" 
                        disabled={loading}
                        className={loading ? "loading" : ""}
                        data-testid="submit-button"
                    >
                        {loading ? "Creating Client..." : "Create Client"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateClient;