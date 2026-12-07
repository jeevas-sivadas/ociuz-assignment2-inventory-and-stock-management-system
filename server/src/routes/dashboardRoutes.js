import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";
import getDashboardStats from "../controllers/dashboardController.js";


const dashboardRouter = Router();

dashboardRouter.get("/dashboardStats", authMiddleware, roleMiddleware, getDashboardStats);

export default dashboardRouter;