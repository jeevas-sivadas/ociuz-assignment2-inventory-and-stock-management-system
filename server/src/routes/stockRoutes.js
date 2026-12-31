import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";
import stockIn, { stockOut, getStockByBranch, getAllStocks, getStockByProduct, getTotalStockByProduct, getLowStock, getAllTransactions, stockAdjustment, stockTransfer } from "../controllers/stockController.js";


const stockRouter = Router();

stockRouter.post("/stock-in", authMiddleware, stockIn);
stockRouter.post("/stock-out", authMiddleware, stockOut);
stockRouter.get("/stock-by-branch/:branchId", authMiddleware, getStockByBranch);
stockRouter.get("/stock-all", authMiddleware, getAllStocks);
stockRouter.get("/stock-by-product/:productId", authMiddleware, getStockByProduct);
stockRouter.get("/total-stock-by-product/:productId", authMiddleware, getTotalStockByProduct);
stockRouter.get("/low-stock", authMiddleware, getLowStock);
stockRouter.get("/stock-transactions", authMiddleware, getAllTransactions);
stockRouter.patch("/stock-adjustment", authMiddleware, roleMiddleware, stockAdjustment);
stockRouter.post("/stock-transfer", authMiddleware, stockTransfer);

export default stockRouter;