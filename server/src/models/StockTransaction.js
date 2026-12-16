import mongoose from "mongoose";

const stockTransactionSchema = new mongoose.Schema(
    {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        supplierId: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier" },
        branchId: { type: mongoose.Schema.Types.ObjectId, ref: "Branch", required: true },
        fromBranchId: { type: mongoose.Schema.Types.ObjectId, ref: "Branch" },
        toBranchId: { type: mongoose.Schema.Types.ObjectId, ref: "Branch" },
        transferId: { type: mongoose.Schema.Types.ObjectId },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        type: { type: String, enum: ["stock_in", "stock_out", "adjustment", "stock_transfer"], required: true },
        quantity: { type: Number, required: true, min: 0 },
        previousStock: { type: Number, required: true, min: 0 },
        updatedStock: { type: Number, required: true, min: 0 },
        adjustmentDirection: { type: String, enum: ["increase", "decrease"] },
        reason: { type: String },
        transactionDate: { type: Date, default: Date.now }
    },
    {
        timestamps: true
    }
);
const StockTransaction = mongoose.model("StockTransaction", stockTransactionSchema);

export default StockTransaction;