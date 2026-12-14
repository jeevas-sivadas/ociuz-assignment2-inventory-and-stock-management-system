import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";
import createSubCategory, { getAllSubCategories, getSubCategoryById, updateSubCategory, deleteSubCategory } from "../controllers/subcategoryController.js";

const subcategoryRouter = Router();

subcategoryRouter.post("/", authMiddleware, roleMiddleware, createSubCategory);
subcategoryRouter.get("/", authMiddleware, roleMiddleware, getAllSubCategories);
subcategoryRouter.get("/:id", authMiddleware, roleMiddleware, getSubCategoryById);
subcategoryRouter.put("/:id", authMiddleware, roleMiddleware, updateSubCategory);
subcategoryRouter.delete("/:id", authMiddleware, roleMiddleware, deleteSubCategory);

export default subcategoryRouter;