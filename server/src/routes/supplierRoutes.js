import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";
import createSupplier, { getAllSuppliers, getSupplierById, updateSupplier, deleteSupplier } from "../controllers/supplierController.js";

const supplierRouter = Router();

supplierRouter.post("/", authMiddleware, roleMiddleware, createSupplier);
supplierRouter.get("/", authMiddleware, roleMiddleware, getAllSuppliers);
supplierRouter.get("/:id", authMiddleware, roleMiddleware, getSupplierById);
supplierRouter.put("/:id", authMiddleware, roleMiddleware, updateSupplier);
supplierRouter.delete("/:id", authMiddleware, roleMiddleware, deleteSupplier);

export default supplierRouter;