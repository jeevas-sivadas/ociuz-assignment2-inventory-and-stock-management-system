import mongoose from "mongoose";

const branchStockSchema = new mongoose.Schema(
    {
        branchId: { type: mongoose.Schema.Types.ObjectId, ref: "Branch", required: true },
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        quantity: { type: Number, default: 0, min: 0 },
        minimumStockLevel: { type: Number, default: 5, min: 0 }
    },
    {
        timestamps: true
    }
);

branchStockSchema.index({ branchId: 1, productId: 1 }, { unique: true });

const BranchStock = mongoose.model("BranchStock", branchStockSchema);

export default BranchStock;