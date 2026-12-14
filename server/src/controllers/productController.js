import Category from "../models/Category.js";
import Subcategory from "../models/Subcategory.js";
import Product from "../models/Product.js";
import StockTransaction from "../models/StockTransaction.js";

export default async function createProduct(req, res) {
    try {
        const { name, sku, description, price, categoryId, subcategoryId, minimumStockLevel } = req.body;


        if (!name || !sku || !price || !categoryId || !subcategoryId) {
            return res.status(400).json({
                success: false,
                message: "Product name, SKU, price,category & subcategory are required"
            });
        };

        const existingCategory = await Category.findById(categoryId);

        if (!existingCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        };

        const existingSubCategory = await Subcategory.findById(subcategoryId);

        if (!existingSubCategory) {
            return res.status(404).json({
                success: false,
                message: "Subcategory not found"
            });
        };

        if (existingSubCategory.categoryId.toString() !== categoryId) {
            return res.status(400).json({
                success: false,
                message: "Subcategory does not belong to the selected category"
            });
        };

        const normalizedSku = sku.trim().toUpperCase();
        const duplicateProduct = await Product.findOne({ sku: normalizedSku });

        if (duplicateProduct) {
            return res.status(409).json({
                success: false,
                message: "Product SKU already exists"
            });
        };

        const newProduct = await Product.create({
            name,
            price,
            categoryId,
            subcategoryId,
            minimumStockLevel,
            sku: normalizedSku,
            description
        });

        return res.status(201).json({
            success: true,
            message: "Product saved successfully",
            product: newProduct
        });
    }
    catch (error) {
        console.error("Error creating product:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function getAllProducts(req, res) {
    try {
        const { search, categoryId, lowStock, page, limit } = req.query;
        const filter = {};

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { sku: { $regex: search, $options: "i" } }
            ];
        };

        if (categoryId) {
            filter.categoryId = categoryId;
        };

        if (lowStock === "true") {
            filter.$expr = {
                $lte: ["$currentStock", "$minimumStockLevel"]
            };
        };

        const currentPage = Number(page || 1);
        const itemsPerPage = Number(limit || 10);
        const skip = (currentPage - 1) * itemsPerPage;

        if (!Number.isInteger(currentPage) || currentPage < 1 || !Number.isInteger(itemsPerPage) ||
            itemsPerPage < 1 || itemsPerPage > 100) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters"
            });
        };

        const allProducts = await Product.find(filter).skip(skip).limit(itemsPerPage).populate("categoryId").populate("subcategoryId");
        const totalProducts = await Product.countDocuments(filter);
        const totalPages = Math.ceil(totalProducts / itemsPerPage);

        return res.status(200).json({
            success: true,
            message: "Products fetched successfully",
            products: allProducts,
            totalProducts,
            totalPages,
            currentPage
        });
    }
    catch (error) {
        console.error("Error fetching products:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function getProductById(req, res) {
    try {
        const { id } = req.params;
        const product = await Product.findById(id).populate("categoryId").populate("subcategoryId");

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        };

        return res.status(200).json({
            success: true,
            message: "Product fetched successfully",
            product
        });
    }
    catch (error) {
        console.error("Error fetching product:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function updateProduct(req, res) {
    try {
        const { id } = req.params;
        const { name, sku, description, price, categoryId, subcategoryId, minimumStockLevel } = req.body;
        const existingProduct = await Product.findById(id);

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        };

        const updateData = {};

        if (name !== undefined) {
            updateData.name = name.trim().toLowerCase();
            if (updateData.name === "") {
                return res.status(400).json({
                    success: false,
                    message: "Product name cannot be empty"
                });
            };
        };

        if (sku !== undefined) {
            updateData.sku = sku.trim().toUpperCase();
            if (updateData.sku === "") {
                return res.status(400).json({
                    success: false,
                    message: "Product sku cannot be empty"
                });
            };
        };

        if (description !== undefined) {
            updateData.description = description.trim();
            if (updateData.description === "") {
                return res.status(400).json({
                    success: false,
                    message: "Product description cannot be empty"
                });
            };
        };

        if (price !== undefined) {
            if (!Number.isFinite(price) || price < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product price"
                });
            };
            updateData.price = price;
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

        const targetCategoryId = categoryId ?? existingProduct.categoryId;

        if (subcategoryId !== undefined) {
            const existingSubCategory = await Subcategory.findById(subcategoryId);
            if (!existingSubCategory) {
                return res.status(404).json({
                    success: false,
                    message: "Subcategory not found"
                });
            };

            if (existingSubCategory.categoryId.toString() !== targetCategoryId.toString()) {
                return res.status(400).json({
                    success: false,
                    message: "Subcategory does not belong to the selected category"
                });
            };
            updateData.subcategoryId = subcategoryId;
        };

        if (categoryId !== undefined && subcategoryId === undefined) {

            if (!existingProduct.subcategoryId) {
                return res.status(400).json({
                    success: false,
                    message: "Please select a subcategory when changing category"
                });
            };

            const existingSubCategory = await Subcategory.findById(existingProduct.subcategoryId);

            if (!existingSubCategory) {
                return res.status(404).json({
                    success: false,
                    message: "Existing subcategory not found"
                });
            };

            if (existingSubCategory.categoryId.toString() !== categoryId) {
                return res.status(400).json({
                    success: false,
                    message: "Selected category does not match the existing subcategory"
                });
            };

        };

        if (minimumStockLevel !== undefined) {
            if (!Number.isFinite(minimumStockLevel) || minimumStockLevel < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product minimumStockLevel"
                });
            };
            updateData.minimumStockLevel = minimumStockLevel;
        };

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided to update"
            });
        };

        if (updateData.sku) {
            const duplicateProduct = await Product.findOne({
                sku: updateData.sku,
                _id: { $ne: id }
            });

            if (duplicateProduct) {
                return res.status(409).json({
                    success: false,
                    message: "Product already exists"
                });
            };
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).populate("categoryId").populate("subcategoryId");

        return res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product: updatedProduct
        });
    }
    catch (error) {
        console.error("Error updating product:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function deleteProduct(req, res) {
    try {
        const { id } = req.params;
        const existingProduct = await Product.findById(id);

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        };

        const existingTransaction = await StockTransaction.findOne({
            productId: id
        });

        if (existingTransaction) {
            existingProduct.isActive = false;
            await existingProduct.save();
            return res.status(200).json({
                success: true,
                message: "Product deactivated successfully"
            });
        };

        const deletedProduct = await Product.findByIdAndDelete(
            id
        );

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully",
            product: deletedProduct
        });
    }
    catch (error) {
        console.error("Error deleting product:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};
