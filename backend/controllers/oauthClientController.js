import OAuthClient from "../models/OAuthClient.js";
import crypto from "crypto";
import mongoose from "mongoose";
import userModel from "../models/userModel.js";

// Generate random strings
function generateRandomString(length = 32) {
  return crypto.randomBytes(Math.ceil(length / 2)).toString("hex").slice(0, length);
}

// Helper function to validate ObjectId
function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// Register new client
export const registerClient = async (req, res) => {
  const { name, redirectUris, logo, isPublic } = req.body;
  const ownerId = req.user._id; // From authenticated user

  if (!name || !redirectUris || !Array.isArray(redirectUris) || redirectUris.length === 0) {
    return res.status(400).json({ success: false, message: "Name and redirectUris are required" });
  }

  try {
    const clientId = generateRandomString(16);
    const isPublicClient = Boolean(isPublic);
    const clientSecret = isPublicClient ? null : generateRandomString(32);

    console.log('🔧 Creating client:', {
      clientId,
      isPublicClient,
      hasSecret: !!clientSecret
    });

    const newClient = new OAuthClient({
      clientId,
      clientSecret,
      redirectUris,
      name,
      logo: logo || "",
      owner: ownerId,
      isPublic: isPublicClient,
    });

    await newClient.save();

    const response = {
      success: true,
      client: {
        clientId,
        name,
        redirectUris,
        logo: newClient.logo,
        owner: ownerId,
        isPublic: isPublicClient,
      },
    };

    // Only include clientSecret for non-public clients
    if (!isPublicClient && clientSecret) {
      response.client.clientSecret = clientSecret;
    }

    console.log('✅ Client created successfully:', {
      clientId,
      hasSecretInResponse: !!response.client.clientSecret,
      isPublic: isPublicClient
    });

    return res.json(response);
  } catch (error) {
    console.log('❌ Error creating client:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all clients (admin only)
export const listClients = async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }

    const clients = await OAuthClient.find({}, "-clientSecret")
      .populate("owner", "name email");
    
    res.json({ success: true, clients });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get user's own clients
export const getUserClients = async (req, res) => {
  try {
    const clients = await OAuthClient.find({ owner: req.user._id }, "-clientSecret");
    res.json({ success: true, clients });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get client by ID (public endpoint - no auth required)
export const getPublicClientInfo = async (req, res) => {
  try {
    const clientId = req.params.clientId;
    
    console.log('🔍 Getting public client info for clientId:', clientId);

    // Query by clientId and only return public information
    const client = await OAuthClient.findOne({ clientId }, "clientId name logo redirectUris isPublic");

    if (!client) {
      console.log('❌ Client not found');
      return res.status(404).json({ success: false, message: "Client not found" });
    }

    console.log('📋 Public client found:', {
      id: client._id,
      name: client.name,
      clientId: client.clientId
    });

    // Return only public client information (no secrets or sensitive data)
    res.json({ 
      success: true, 
      client: {
        clientId: client.clientId,
        name: client.name,
        logo: client.logo,
        redirectUris: client.redirectUris,
        isPublic: client.isPublic
      }
    });
  } catch (error) {
    console.error('💥 Error in getPublicClientInfo:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get client by ID (protected endpoint)
export const getClientById = async (req, res) => {
  try {
    const clientId = req.params.id;
    
    console.log('🔍 Getting client by clientId:', clientId);
    console.log('👤 Current user:', {
      id: req.user._id,
      email: req.user.email,
      isAdmin: req.user.isAdmin
    });

    // Query by clientId instead of _id
    const client = await OAuthClient.findOne({ clientId }, "-clientSecret")
      .populate("owner", "name email");

    if (!client) {
      console.log('❌ Client not found');
      return res.status(404).json({ success: false, message: "Client not found" });
    }

    console.log('📋 Client found:', {
      id: client._id,
      name: client.name,
      owner: client.owner
    });

    // Debug the authorization check
    const clientOwnerId = client.owner._id || client.owner;
    const currentUserId = req.user._id;
    const isOwner = clientOwnerId.toString() === currentUserId.toString();
    const isAdmin = req.user.isAdmin;

    console.log('🔐 Authorization check:', {
      clientOwnerId: clientOwnerId.toString(),
      currentUserId: currentUserId.toString(),
      isOwner,
      isAdmin,
      authorized: isOwner || isAdmin
    });

    // Only owner or admin can access
    if (!isOwner && !isAdmin) {
      console.log('❌ Authorization failed');
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    console.log('✅ Authorization successful');
    res.json({ success: true, client });
  } catch (error) {
    console.error('💥 Error in getClientById:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update client
export const updateClient = async (req, res) => {
  try {
    const clientId = req.params.id;
    
    console.log('🔄 Updating client with clientId:', clientId);

    // Query by clientId instead of _id
    const client = await OAuthClient.findOne({ clientId });

    if (!client) {
      return res.status(404).json({ success: false, message: "Client not found" });
    }

    // Only owner or admin can update
    if (client.owner.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    const { name, redirectUris, logo, isPublic } = req.body;
    
    if (name) client.name = name;
    if (logo !== undefined) client.logo = logo;
    if (isPublic !== undefined) client.isPublic = isPublic;
    if (redirectUris && Array.isArray(redirectUris)) {
      client.redirectUris = redirectUris;
    }
    
    client.updatedAt = new Date();
    await client.save();

    const updatedClient = client.toObject();
    delete updatedClient.clientSecret;

    res.json({ success: true, client: updatedClient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete client
export const deleteClient = async (req, res) => {
  try {
    const clientId = req.params.id;
    
    console.log('🗑️ Deleting client with clientId:', clientId);

    // Query by clientId instead of _id
    const client = await OAuthClient.findOne({ clientId });

    if (!client) {
      return res.status(404).json({ success: false, message: "Client not found" });
    }

    // Only owner or admin can delete
    if (client.owner.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    await OAuthClient.deleteOne({ clientId });
    res.json({ success: true, message: "Client deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get client secret (owner or admin only)
export const getClientSecret = async (req, res) => {
  try {
    const clientId = req.params.id;
    
    console.log('🔐 Getting client secret for clientId:', clientId);

    // Query by clientId and include clientSecret
    const client = await OAuthClient.findOne({ clientId })
      .populate("owner", "name email");

    if (!client) {
      console.log('❌ Client not found');
      return res.status(404).json({ success: false, message: "Client not found" });
    }

    console.log('📋 Client found:', {
      clientId: client.clientId,
      isPublic: client.isPublic,
      hasSecret: !!client.clientSecret
    });

    // Only owner or admin can access client secret
    const clientOwnerId = client.owner._id || client.owner;
    const currentUserId = req.user._id;
    const isOwner = clientOwnerId.toString() === currentUserId.toString();
    const isAdmin = req.user.isAdmin;

    console.log('🔐 Authorization check:', {
      clientOwnerId: clientOwnerId.toString(),
      currentUserId: currentUserId.toString(),
      isOwner,
      isAdmin,
      authorized: isOwner || isAdmin
    });

    if (!isOwner && !isAdmin) {
      console.log('❌ Authorization failed');
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    // Check if it's a public client (no secret)
    if (client.isPublic) {
      console.log('ℹ️ Public client - no secret');
      return res.json({ 
        success: true, 
        message: "Public client - no client secret",
        clientSecret: null,
        isPublic: true 
      });
    }

    // Return the client secret
    console.log('✅ Returning client secret');
    res.json({ 
      success: true, 
      clientSecret: client.clientSecret,
      isPublic: client.isPublic,
      clientId: client.clientId
    });
  } catch (error) {
    console.error('💥 Error in getClientSecret:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Delete any client
export const adminDeleteClient = async (req, res) => {
  try {
    if (!req.user.isAdmin) {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }

    const clientId = req.params.id;
    
    console.log('🗑️ Admin deleting client with clientId:', clientId);

    await OAuthClient.deleteOne({ clientId });
    res.json({ success: true, message: "Client deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};