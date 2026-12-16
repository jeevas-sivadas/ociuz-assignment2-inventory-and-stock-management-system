import express from 'express';
import cors from "cors";
import authRouter from "./routes/authRoutes.js"
import categoryRouter from './routes/categoryRoutes.js';
import supplierRouter from './routes/supplierRoutes.js';
import productRouter from './routes/productRoutes.js';
import stockRouter from './routes/stockRoutes.js';
import dashboardRouter from './routes/dashboardRoutes.js';
import subcategoryRouter from './routes/subcategoryRoutes.js';
import path from "path";
import { fileURLToPath } from "url";
import branchRouter from './routes/branchRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

app.use(express.json());
app.use(cors());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use("/api/auth", authRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/subcategories", subcategoryRouter);
app.use("/api/suppliers", supplierRouter);
app.use("/api/branches", branchRouter);
app.use("/api/products", productRouter);
app.use("/api/stock", stockRouter);
app.use("/api/dashboard", dashboardRouter);

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Inventory & Stock Management API is running"
    });
});

export default app;