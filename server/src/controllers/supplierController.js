import mongoose from "mongoose";
import Supplier from "../models/Supplier.js";
import StockTransaction from "../models/StockTransaction.js";

export default async function createSupplier(req, res) {
    try {
        const { name, contactPerson, phone, email, address } = req.body;
        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: "Supplier name & email are required"
            });
        };

        const normalizedEmail = email.trim().toLowerCase();
        const duplicateSupplier = await Supplier.findOne({ email: normalizedEmail });

        if (duplicateSupplier) {
            return res.status(409).json({
                success: false,
                message: "Supplier email already exists"
            });
        };

        const newSupplier = await Supplier.create({
            name,
            contactPerson,
            phone,
            email: normalizedEmail,
            address
        });

        return res.status(201).json({
            success: true,
            message: "Supplier saved successfully",
            supplier: newSupplier
        });
    }
    catch (error) {
        console.error("Error creating supplier:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function getAllSuppliers(req, res) {
    try {
        const allSuppliers = await Supplier.find({ isActive: true });
        return res.status(200).json({
            success: true,
            message: "Suppliers fetched successfully",
            suppliers: allSuppliers
        });
    }
    catch (error) {
        console.error("Error fetching suppliers:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function getSupplierById(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid supplier ID"
            });
        };

        const supplier = await Supplier.findById(id);

        if (!supplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier not found"
            });
        };

        return res.status(200).json({
            success: true,
            message: "Supplier fetched successfully",
            supplier
        });
    }
    catch (error) {
        console.error("Error fetching supplier:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function updateSupplier(req, res) {
    try {
        const { id } = req.params;
        const { name, contactPerson, phone, email, address } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid supplier ID"
            });
        };

        const existingSupplier = await Supplier.findById(id);

        if (!existingSupplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier not found"
            });
        };

        const updateData = {};

        if (name !== undefined) {
            updateData.name = name.trim();
            if (updateData.name === "") {
                return res.status(400).json({
                    success: false,
                    message: "Supplier name cannot be empty"
                });
            };
        };

        if (contactPerson !== undefined) {
            updateData.contactPerson = contactPerson.trim();
        };

        if (phone !== undefined) {
            updateData.phone = phone.trim();
        };

        if (email !== undefined) {
            const normalizedEmail = email.trim().toLowerCase();

            if (normalizedEmail === "") {
                return res.status(400).json({
                    success: false,
                    message: "Supplier email cannot be empty"
                });
            }
            updateData.email = normalizedEmail;
        };

        if (address !== undefined) {
            updateData.address = address.trim();
        };

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided to update"
            });
        };

        if (updateData.email) {
            const duplicateSupplier = await Supplier.findOne({
                email: updateData.email,
                _id: { $ne: id }
            });

            if (duplicateSupplier) {
                return res.status(409).json({
                    success: false,
                    message: "Supplier email already exists"
                });
            };
        }

        const updatedSupplier = await Supplier.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        return res.status(200).json({
            success: true,
            message: "Supplier updated successfully",
            supplier: updatedSupplier
        });
    }
    catch (error) {
        console.error("Error updating supplier:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function deleteSupplier(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid supplier ID"
            });
        };

        const existingSupplier = await Supplier.findById(id);

        if (!existingSupplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier not found"
            });
        };

        const existingTransaction = await StockTransaction.findOne({
            supplierId: id,
            type: "stock_in"
        });

        if (existingTransaction) {
            existingSupplier.isActive = false;
            await existingSupplier.save();
            return res.status(200).json({
                success: true,
                message: "Supplier deactivated successfully"
            });
        };

        const deletedSupplier = await Supplier.findByIdAndDelete(
            id
        );

        return res.status(200).json({
            success: true,
            message: "Supplier deleted successfully",
            supplier: deletedSupplier
        });
    }
    catch (error) {
        console.error("Error deleting supplier:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};