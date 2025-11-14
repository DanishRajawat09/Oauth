import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Client.css"; // Import the separate CSS file
import { toast } from "react-toastify";

const Client = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    redirectUris: [],
    logo: "",
    isPublic: false,
  });

  // Fetch client data
  useEffect(() => {
    const fetchClient = async () => {
      try {
        const { data } = await axios.get(`http://localhost:8000/oauth/clients/${id}`, { withCredentials: true });
        if (data.success) {
          setClient(data.client);
          setFormData({
            name: data.client.name,
            redirectUris: data.client.redirectUris,
            logo: data.client.logo || "",
            isPublic: data.client.isPublic,
          });
        } else {
          toast.error(data.message || "Client not found");
          navigate("/login");
        }
      } catch (error) {
        toast.error(error.response?.data?.message || "Error fetching client");
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };
    fetchClient();
  }, [id, navigate]);

  // Handle form updates
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "redirectUris") {
      setFormData({ ...formData, redirectUris: value.split(",").map((uri) => uri.trim()) });
    } else if (type === "checkbox") {
      setFormData({ ...formData, [name]: checked });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Update client
  const handleUpdate = async () => {
    try {
      const { data } = await axios.put(
        `http://localhost:8000/oauth/clients/${id}`,
        formData,
        { withCredentials: true }
      );
      if (data.success) {
        toast.success("Client updated successfully");
        setClient(data.client);
        setEditMode(false);
      } else {
        toast.error(data.message || "Failed to update client");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Error updating client");
    }
  };

  // Delete client
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this client?")) return;
    try {
      const { data } = await axios.delete(`http://localhost:8000/oauth/clients/${id}`, { withCredentials: true });
      if (data.success) {
        toast.success("Client deleted");
        navigate("/developer/clients/my");
      } else {
        toast.error(data.message || "Failed to delete client");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Error deleting client");
    }
  };

  if (loading) return <div className="client-loading">Loading...</div>;
  if (!client) return null;

  return (
    <div className="client-container">
      <h1>Client Details</h1>
      {editMode ? (
        <div className="client-form">
          <label>Name:</label>
          <input type="text" name="name" value={formData.name} onChange={handleChange} />

          <label>Redirect URIs (comma separated):</label>
          <input type="text" name="redirectUris" value={formData.redirectUris.join(", ")} onChange={handleChange} />

          <label>Logo URL:</label>
          <input type="text" name="logo" value={formData.logo} onChange={handleChange} />

          <label>
            <input type="checkbox" name="isPublic" checked={formData.isPublic} onChange={handleChange} /> Public Client
          </label>

          <div className="client-buttons">
            <button className="save-btn" onClick={handleUpdate}>Save</button>
            <button className="cancel-btn" onClick={() => setEditMode(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="client-details">
          {client.logo && <img src={client.logo} alt="Logo" className="client-logo" />}
          <p><strong>Client ID:</strong> {client.clientId}</p>
          {!client.isPublic && <p><strong>Client Secret:</strong> {client.clientSecret}</p>}
          <p><strong>Name:</strong> {client.name}</p>
          <p><strong>Redirect URIs:</strong> {client.redirectUris.join(", ")}</p>
          <p><strong>Public:</strong> {client.isPublic ? "Yes" : "No"}</p>
          <p><strong>Owner:</strong> {client.owner?.name} ({client.owner?.email})</p>

          <div className="client-buttons">
            <button className="edit-btn" onClick={() => setEditMode(true)}>Edit</button>
            <button className="delete-btn" onClick={handleDelete}>Delete</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Client;
