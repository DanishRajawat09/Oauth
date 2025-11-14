import express from "express";
import Login from "../controllers/comapnyController.js"
const comapnyRoutes = express.Router();

comapnyRoutes.post("/hosting/login", Login)
comapnyRoutes.post("/uptime/login", Login)

export default comapnyRoutes;