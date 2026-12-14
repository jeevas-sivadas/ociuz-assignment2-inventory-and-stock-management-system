import express from 'express';
import cors from "cors";
import authRouter from "./routes/authRoutes.js"
import categoryRouter from './routes/categoryRoutes.js';
import supplierRouter from './routes/supplierRoutes.js';
import productRouter from './routes/productRoutes.js';
import stockRouter from './routes/stockRoutes.js';
import dashboardRouter from './routes/dashboardRoutes.js';
import subcategoryRouter from './routes/subcategoryRoutes.js';

const app = express();

app.use(express.json());
app.use(cors());
app.use("/api/auth", authRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/subcategories", subcategoryRouter);
app.use("/api/suppliers", supplierRouter);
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