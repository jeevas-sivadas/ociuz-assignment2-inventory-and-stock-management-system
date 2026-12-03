import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";
import createProduct, { getAllProducts, getProductById, updateProduct, deleteProduct } from "../controllers/productController.js";

const productRouter = Router();

productRouter.post("/", authMiddleware, roleMiddleware, createProduct);
productRouter.get("/", authMiddleware, roleMiddleware, getAllProducts);
productRouter.get("/:id", authMiddleware, roleMiddleware, getProductById);
productRouter.put("/:id", authMiddleware, roleMiddleware, updateProduct);
productRouter.delete("/:id", authMiddleware, roleMiddleware, deleteProduct);

export default productRouter;