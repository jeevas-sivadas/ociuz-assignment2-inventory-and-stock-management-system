import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Subcategory from "../models/Subcategory.js";

export default async function createCategory(req, res) {
    const { name, description } = req.body;
    try {
        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });
        };

        const normalizedName = name.trim().toLowerCase();
        const duplicateCategory = await Category.findOne({ name: normalizedName });

        if (duplicateCategory) {
            return res.status(409).json({
                success: false,
                message: "Category already exists"
            });
        };

        await Category.create({
            name: normalizedName,
            description
        });
        return res.status(201).json({
            success: true,
            message: "Category saved successfully"
        });
    }
    catch (error) {
        console.error("Error creating category:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };

};

export async function getAllCategories(req, res) {
    try {
        const allCategories = await Category.find();
        return res.status(200).json({
            success: true,
            message: "Categories fetched successfully",
            categories: allCategories
        });
    }
    catch (error) {
        console.error("Error fetching categories:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function getCategoryById(req, res) {
    try {
        const { id } = req.params;
        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        };

        return res.status(200).json({
            success: true,
            message: "Category fetched successfully",
            category
        });
    }
    catch (error) {
        console.error("Error fetching category:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function updateCategory(req, res) {
    try {
        const { id } = req.params;
        const { name, description } = req.body;
        const existingCategory = await Category.findById(id);

        if (!existingCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        };

        const updateData = {};

        if (name !== undefined) {
            updateData.name = name.trim().toLowerCase();
            if (updateData.name === "") {
                return res.status(400).json({
                    success: false,
                    message: "Category name cannot be empty"
                });
            };
        };

        if (description !== undefined) {
            updateData.description = description.trim();
        };

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided to update"
            });
        };

        if (updateData.name) {
            const duplicateCategory = await Category.findOne({
                name: updateData.name,
                _id: { $ne: id }
            });

            if (duplicateCategory) {
                return res.status(409).json({
                    success: false,
                    message: "Category already exists"
                });
            };
        }

        const updatedCategory = await Category.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        return res.status(200).json({
            success: true,
            message: "Category updated successfully",
            category: updatedCategory
        });
    }
    catch (error) {
        console.error("Error updating Category:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function deleteCategory(req, res) {
    try {
        const { id } = req.params;
        const existingCategory = await Category.findById(id);

        if (!existingCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        };

        const existingProduct = await Product.findOne({
            categoryId: id
        });
        if (existingProduct) {
            return res.status(409).json({
                success: false,
                message: "Category is being used by a product"
            });
        };

        const existingSubCategory = await Subcategory.findOne({
            categoryId: id
        });
        if (existingSubCategory) {
            return res.status(409).json({
                success: false,
                message: "Category is being used by a subcategory"
            });
        };

        const deletedCategory = await Category.findByIdAndDelete(
            id
        );

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully",
            category: deletedCategory
        });
    }
    catch (error) {
        console.error("Error deleting Category:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};