import Product from "../models/Product.js";
import Supplier from "../models/Supplier.js";
import Category from "../models/Category.js";
import StockTransaction from "../models/StockTransaction.js";
import User from "../models/User.js";

export default async function getDashboardStats(req, res) {
    try {
        const totalProducts = await Product.countDocuments();
        const totalSuppliers = await Supplier.countDocuments();
        const totalCategories = await Category.countDocuments();
        const totalStockTransactions = await StockTransaction.countDocuments();
        const totalStaff = await User.countDocuments({ role: "staff", approvalStatus: "approved", isActive: true });
        const lowStockProducts = await Product.countDocuments({
            $expr: {
                $lte: ["$currentStock", "$minimumStockLevel"]
            }
        });

        return res.status(200).json({
            success: true,
            message: "Dashboard statistics fetched successfully",
            stats: { totalProducts, totalSuppliers, totalCategories, totalStockTransactions, totalStaff, lowStockProducts }
        });
    }
    catch (error) {
        console.error("Error creating dashboard statistics:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};