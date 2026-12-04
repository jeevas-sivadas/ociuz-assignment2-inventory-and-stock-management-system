import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";
import registerUser, { loginUser, getPendingStaff, approveStaff, rejectStaff, createStaff } from "../controllers/authController.js";

const authRouter = Router();

authRouter.post("/register", registerUser);
authRouter.post("/login", loginUser);
authRouter.get("/pending-staff", authMiddleware, roleMiddleware, getPendingStaff);
authRouter.patch("/approve-staff/:id", authMiddleware, roleMiddleware, approveStaff);
authRouter.patch("/reject-staff/:id", authMiddleware, roleMiddleware, rejectStaff);
authRouter.post("/create-staff", authMiddleware, roleMiddleware, createStaff);

export default authRouter;