import express from "express";
import { 
  registerClient, 
  listClients, 
  getUserClients,
  getClientById,
  updateClient,
  deleteClient,
  adminDeleteClient
} from "../controllers/oauthClientController.js";
import { protect, admin } from "../middleweare/authMiddleware.js";

const router = express.Router();

router.post("/register", protect, registerClient);
router.get("/", protect, admin, listClients);
router.get("/my", protect, getUserClients);
router.get("/:id", protect, getClientById);
router.put("/:id", protect, updateClient);
router.delete("/:id", protect, deleteClient);
router.delete("/admin/:id", protect, admin, adminDeleteClient);

export default router;