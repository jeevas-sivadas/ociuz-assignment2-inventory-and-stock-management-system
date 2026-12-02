import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";
import createCategory, { getAllCategories, getCategoryById, updateCategory, deleteCategory } from "../controllers/categoryController.js";

const categoryRouter = Router();

categoryRouter.post("/", authMiddleware, roleMiddleware, createCategory);
categoryRouter.get("/", authMiddleware, roleMiddleware, getAllCategories);
categoryRouter.get("/:id", authMiddleware, roleMiddleware, getCategoryById);
categoryRouter.put("/:id", authMiddleware, roleMiddleware, updateCategory);
categoryRouter.delete("/:id", authMiddleware, roleMiddleware, deleteCategory);

export default categoryRouter;