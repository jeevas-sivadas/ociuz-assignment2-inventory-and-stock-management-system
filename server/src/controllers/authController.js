import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import Branch from "../models/Branch.js";

export default async function registerUser(req, res) {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        };

        const normalizedEmail = email.trim().toLowerCase();
        const existingEmail = await User.findOne({
            email: normalizedEmail
        });

        if (existingEmail) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        };

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            role: "staff",
            approvalStatus: "pending"
        });

        return res.status(201).json({
            success: true,
            message: "Staff created successfully"
        });
    }
    catch (error) {
        console.error("Error creating Staff:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function loginUser(req, res) {

    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        };

        const normalizedEmail = email.trim().toLowerCase();
        const existingEmail = await User.findOne({
            email: normalizedEmail
        })
            .select("+password");

        if (!existingEmail) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        };

        const isPasswordValid = await bcrypt.compare(password, existingEmail.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        };

        if (!existingEmail.isActive) {
            return res.status(403).json({
                success: false,
                message: "Account is inactive"
            });
        };

        if (existingEmail.approvalStatus !== "approved") {
            return res.status(403).json({
                success: false,
                message: "Account is awaiting Admin approval or has been rejected"
            });
        };

        const token = jwt.sign({ id: existingEmail._id, role: existingEmail.role, branchId: existingEmail.branchId },
            process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                name: existingEmail.name,
                email: existingEmail.email,
                role: existingEmail.role
            }
        });

    }
    catch (error) {
        console.error("Error logging in:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function getPendingStaff(req, res) {
    try {
        const pendingStaff = await User.find({ role: "staff", approvalStatus: "pending" }).populate("branchId").select("-password");
        return res.status(200).json({
            success: true,
            message: "Pending staff fetched successfully",
            staff: pendingStaff,

        });
    }
    catch (error) {
        console.error("Error fetching pending staff:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function approveStaff(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid staff ID"
            });
        };

        const { branchId } = req.body;

        if (!branchId || !mongoose.Types.ObjectId.isValid(branchId)) {
            return res.status(400).json({
                success: false,
                message: "Valid branch ID is required"
            });
        };

        const existingBranch = await Branch.findById(branchId);

        if (existingBranch === null) {
            return res.status(404).json({
                success: false,
                message: "Branch not found"
            });
        };

        if (!existingBranch.isActive) {
            return res.status(400).json({
                success: false,
                message: "Cannot assign staff to an inactive branch"
            });
        };

        const existingStaff = await User.findById(id);

        if (!existingStaff) {
            return res.status(404).json({
                success: false,
                message: "Staff not found"
            });
        };

        if (existingStaff.role !== "staff") {
            return res.status(400).json({
                success: false,
                message: "User is not a staff account"
            });
        };

        if (existingStaff.approvalStatus === "approved") {
            return res.status(400).json({
                success: false,
                message: "Staff account is already approved"
            });
        };

        if (existingStaff.approvalStatus !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending staff accounts can be approved"
            });
        };

        existingStaff.branchId = branchId;

        existingStaff.approvalStatus = "approved";
        await existingStaff.save();
        return res.status(200).json({
            success: true,
            message: "Staff approved successfully",

        });
    }
    catch (error) {
        console.error("Error approving staff:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function rejectStaff(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid staff ID"
            });
        };

        const existingStaff = await User.findById(id);

        if (!existingStaff) {
            return res.status(404).json({
                success: false,
                message: "Staff not found"
            });
        };

        if (existingStaff.role !== "staff") {
            return res.status(400).json({
                success: false,
                message: "User is not a staff account"
            });
        };

        if (existingStaff.approvalStatus !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending staff accounts can be rejected"
            });
        };

        existingStaff.approvalStatus = "rejected";
        await existingStaff.save();
        return res.status(200).json({
            success: true,
            message: "Staff rejected successfully",

        });
    }
    catch (error) {
        console.error("Error rejecting staff:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function createStaff(req, res) {
    try {
        const { name, email, password, branchId } = req.body;

        if (
            typeof name !== "string" || !name.trim() ||
            typeof email !== "string" || !email.trim() ||
            typeof password !== "string" || !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        };

        if (!branchId || !mongoose.Types.ObjectId.isValid(branchId)) {
            return res.status(400).json({
                success: false,
                message: "Valid branch ID is required"
            });
        };

        const existingBranch = await Branch.findById(branchId);

        if (existingBranch === null) {
            return res.status(404).json({
                success: false,
                message: "Branch not found"
            });
        };

        if (!existingBranch.isActive) {
            return res.status(400).json({
                success: false,
                message: "Cannot assign staff to an inactive branch"
            });
        };
        const normalizedName = name.trim()
        const normalizedEmail = email.trim().toLowerCase();
        const existingEmail = await User.findOne({
            email: normalizedEmail
        });

        if (existingEmail) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        };

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            name: normalizedName,
            branchId,
            email: normalizedEmail,
            password: hashedPassword,
            role: "staff",
            approvalStatus: "approved",
            isActive: true
        });

        return res.status(201).json({
            success: true,
            message: "Staff created successfully"
        });
    }
    catch (error) {
        console.error("Error creating Staff:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};