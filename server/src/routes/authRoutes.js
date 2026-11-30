import { Router } from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";
import registerUser, { loginUser } from "../controllers/authController.js";

const authRouter = Router();

authRouter.post("/register", authMiddleware, roleMiddleware, registerUser);
authRouter.post("/login", loginUser);

export default authRouter;