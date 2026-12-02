import Supplier from "../models/Supplier.js";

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
        console.error("Error creating Supplier:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};
