import Category from "../models/Category.js";
import Product from "../models/Product.js";
import Subcategory from "../models/Subcategory.js";

export default async function createSubCategory(req, res) {
    const { name, categoryId } = req.body;
    try {
        if (!name || !categoryId) {
            return res.status(400).json({
                success: false,
                message: "SubCategory name and Category Id are required"
            });
        };

        const normalizedName = name.trim().toLowerCase();
        const existingCategory = await Category.findById(categoryId);

        if (!existingCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        };

        const existingSubcategory = await Subcategory.findOne({
            name: normalizedName,
            categoryId
        });

        if (existingSubcategory) {
            return res.status(409).json({
                success: false,
                message: "Subcategory already exists"
            });
        };

        const newSubcategory = await Subcategory.create({
            name: normalizedName,
            categoryId
        });
        return res.status(201).json({
            success: true,
            message: "Subcategory saved successfully",
            subcategory: newSubcategory
        });
    }
    catch (error) {
        console.error("Error creating subcategory:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function getAllSubCategories(req, res) {
    try {
        const allSubCategories = await Subcategory.find().populate("categoryId");;
        return res.status(200).json({
            success: true,
            message: "Subcategories fetched successfully",
            subcategories: allSubCategories
        });
    }
    catch (error) {
        console.error("Error fetching subcategories:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function getSubCategoryById(req, res) {
    try {
        const { id } = req.params;
        const subcategory = await Subcategory.findById(id).populate("categoryId");

        if (!subcategory) {
            return res.status(404).json({
                success: false,
                message: "Subcategory not found"
            });
        };

        return res.status(200).json({
            success: true,
            message: "Subcategory fetched successfully",
            subcategory
        });
    }
    catch (error) {
        console.error("Error fetching subcategory:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function updateSubCategory(req, res) {
    try {
        const { id } = req.params;
        const { name, categoryId } = req.body;
        const existingSubCategory = await Subcategory.findById(id);

        if (!existingSubCategory) {
            return res.status(404).json({
                success: false,
                message: "Subcategory not found"
            });
        };

        const updateData = {};

        if (name !== undefined) {
            updateData.name = name.trim().toLowerCase();
            if (updateData.name === "") {
                return res.status(400).json({
                    success: false,
                    message: "Subcategory name cannot be empty"
                });
            };
        };

        if (categoryId !== undefined) {
            const existingCategory = await Category.findById(categoryId);
            if (!existingCategory) {
                return res.status(404).json({
                    success: false,
                    message: "Category not found"
                });
            };
            updateData.categoryId = categoryId;
        };

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided to update"
            });
        };

        const targetCategoryId = categoryId ?? existingSubCategory.categoryId;

        if (updateData.name) {
            const duplicateSubCategory = await Subcategory.findOne({
                name: updateData.name,
                _id: { $ne: id },
                categoryId: targetCategoryId
            });

            if (duplicateSubCategory) {
                return res.status(409).json({
                    success: false,
                    message: "Subcategory already exists"
                });
            };
        };

        const updatedSubCategory = await Subcategory.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).populate("categoryId");

        return res.status(200).json({
            success: true,
            message: "Subcategory updated successfully",
            subcategory: updatedSubCategory
        });
    }
    catch (error) {
        console.error("Error updating Subcategory:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function deleteSubCategory(req, res) {
    try {
        const { id } = req.params;
        const existingSubCategory = await Subcategory.findById(id);

        if (!existingSubCategory) {
            return res.status(404).json({
                success: false,
                message: "Subcategory not found"
            });
        };

        const existingProduct = await Product.findOne({
            subcategoryId: id
        });
        if (existingProduct) {
            return res.status(409).json({
                success: false,
                message: "Subcategory is being used by a product"
            });
        };

        const deletedSubCategory = await Subcategory.findByIdAndDelete(
            id
        );

        return res.status(200).json({
            success: true,
            message: "Subcategory deleted successfully",
            subcategory: deletedSubCategory
        });
    }
    catch (error) {
        console.error("Error deleting Subcategory:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};