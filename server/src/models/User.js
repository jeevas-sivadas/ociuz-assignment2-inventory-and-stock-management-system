import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true },
        password: { type: String, required: true, select: false },
        role: { type: String, enum: ["admin", "staff"], default: "staff" },
        branchId: { type: mongoose.Schema.Types.ObjectId, ref: "Branch", default: null },
        approvalStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
        isActive: { type: Boolean, default: true }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

export default User;