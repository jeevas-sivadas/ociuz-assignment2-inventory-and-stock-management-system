import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";
import stockIn, { stockOut, stockAdjustment } from "../controllers/stockController.js";


const stockRouter = Router();

stockRouter.post("/stock-in", authMiddleware, stockIn);
stockRouter.post("/stock-out", authMiddleware, stockOut);
stockRouter.patch("/stock-adjustment", authMiddleware, roleMiddleware, stockAdjustment);

export default stockRouter;