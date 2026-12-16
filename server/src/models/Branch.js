import mongoose from "mongoose";

const branchSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        branchCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
        phone: { type: String },
        address: { type: String, required: true },
        isActive: { type: Boolean, default: true }
    },
    {
        timestamps: true
    }
);

const Branch = mongoose.model("Branch", branchSchema);

export default Branch;