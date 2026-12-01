import Category from "../models/Category.js";

export default async function createCategory(req, res) {
    const { name, description } = req.body;
    try {
        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });
        };

        const nameNormalized = name.trim().toLowerCase();
        const duplicateCategory = await Category.findOne({ name: nameNormalized });

        if (duplicateCategory) {
            return res.status(409).json({
                success: false,
                message: "Category already exists"
            });
        };

        await Category.create({
            name: nameNormalized,
            description
        });
        return res.status(201).json({
            success: true,
            message: "Category saved successfully"
        });
    }
    catch (error) {
        console.error("Error creating Category:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };

};