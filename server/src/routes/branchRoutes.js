import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";
import createBranch, { getAllBranches, getBranchById, updateBranch, deleteBranch } from "../controllers/branchController.js";

const branchRouter = Router();

branchRouter.post("/", authMiddleware, roleMiddleware, createBranch);
branchRouter.get("/", authMiddleware, getAllBranches);
branchRouter.get("/:id", authMiddleware, getBranchById);
branchRouter.put("/:id", authMiddleware, roleMiddleware, updateBranch);
branchRouter.delete("/:id", authMiddleware, roleMiddleware, deleteBranch);

export default branchRouter;