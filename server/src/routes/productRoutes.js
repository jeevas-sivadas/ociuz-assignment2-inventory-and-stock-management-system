import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";
import upload from "../middlewares/upload.js";
import createProduct, { getAllProducts, getProductById, updateProduct, deleteProduct } from "../controllers/productController.js";

const productRouter = Router();

productRouter.post("/", authMiddleware, roleMiddleware, upload.array("images", 5), createProduct);
productRouter.get("/", authMiddleware, roleMiddleware, getAllProducts);
productRouter.get("/:id", authMiddleware, roleMiddleware, getProductById);
productRouter.put("/:id", authMiddleware, roleMiddleware, upload.array("images", 5), updateProduct);
productRouter.delete("/:id", authMiddleware, roleMiddleware, deleteProduct);

export default productRouter;