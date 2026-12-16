import Branch from "../models/Branch.js";
import BranchStock from "../models/BranchStock.js";
import User from "../models/User.js"
import mongoose from "mongoose";

export default async function createBranch(req, res) {
    try {
        const { name, branchCode, phone, address } = req.body;

        if (!name || !branchCode || !address) {
            return res.status(400).json({
                success: false,
                message: "Name, branch code and address are required"
            });
        }

        const normalizedBranchCode = branchCode.trim().toUpperCase();
        const existingBranch = await Branch.findOne({
            branchCode: normalizedBranchCode
        });

        if (existingBranch) {
            return res.status(409).json({
                success: false,
                message: "Branch code already exists"
            });
        }

        const newBranch = await Branch.create({
            name,
            branchCode: normalizedBranchCode,
            phone,
            address
        });

        return res.status(201).json({
            success: true,
            message: "Branch created successfully",
            branch: newBranch
        });

    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message
        });
    }
};

export async function getAllBranches(req, res) {
    try {
        const allBranches = await Branch.find();
        return res.status(200).json({
            success: true,
            message: "Branches fetched successfully",
            branches: allBranches
        });
    }
    catch (error) {
        console.error("Error fetching branches:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function getBranchById(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid branch ID"
            });
        };

        const branch = await Branch.findById(id);

        if (!branch) {
            return res.status(404).json({
                success: false,
                message: "Branch not found"
            });
        };

        return res.status(200).json({
            success: true,
            message: "Branch fetched successfully",
            branch
        });
    }
    catch (error) {
        console.error("Error fetching branch:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function updateBranch(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid branch ID"
            });
        };

        const { name, branchCode, phone, address } = req.body;
        const existingBranch = await Branch.findById(id);

        if (!existingBranch) {
            return res.status(404).json({
                success: false,
                message: "Branch not found"
            });
        };

        const updateData = {};

        if (name !== undefined) {
            updateData.name = name.trim();
            if (updateData.name === "") {
                return res.status(400).json({
                    success: false,
                    message: "Branch name cannot be empty"
                });
            };
        };

        if (branchCode !== undefined) {
            updateData.branchCode = branchCode.trim().toUpperCase();
            if (updateData.branchCode === "") {
                return res.status(400).json({
                    success: false,
                    message: "Branch Code cannot be empty"
                });
            };
        };

        if (updateData.branchCode) {
            const duplicateBranch = await Branch.findOne({
                branchCode: updateData.branchCode,
                _id: { $ne: id }
            });

            if (duplicateBranch) {
                return res.status(409).json({
                    success: false,
                    message: "Branch already exists"
                });
            };
        };

        if (phone !== undefined) {
            updateData.phone = phone.trim();
        };

        if (address !== undefined) {
            updateData.address = address.trim();
            if (updateData.address === "") {
                return res.status(400).json({
                    success: false,
                    message: "Branch address cannot be empty"
                });
            };
        };

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided to update"
            });
        };

        const updatedBranch = await Branch.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        return res.status(200).json({
            success: true,
            message: "Branch updated successfully",
            branch: updatedBranch
        });
    }
    catch (error) {
        console.error("Error updating Branch:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function deleteBranch(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid branch ID"
            });
        };

        const existingBranch = await Branch.findById(id);

        if (!existingBranch) {
            return res.status(404).json({
                success: false,
                message: "Branch not found"
            });
        };

        const existingUser = await User.findOne({
            branchId: id,
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete branch because staff members are assigned to it"
            });
        };

        const existingBranchStock = await BranchStock.findOne({
            branchId: id,
        });

        if (existingBranchStock) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete branch because stock records are associated with it"
            });
        };

        const deletedBranch = await Branch.findByIdAndDelete(
            id
        );

        return res.status(200).json({
            success: true,
            message: "Branch deleted successfully",
            branch: deletedBranch
        });
    }
    catch (error) {
        console.error("Error deleting branch:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};