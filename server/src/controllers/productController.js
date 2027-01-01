import mongoose from "mongoose";
import Category from "../models/Category.js";
import Subcategory from "../models/Subcategory.js";
import Product from "../models/Product.js";
import BranchStock from "../models/BranchStock.js";
import Branch from "../models/Branch.js";
import StockTransaction from "../models/StockTransaction.js";

export default async function createProduct(req, res) {
    try {
        const { name, sku, description, price, categoryId, subcategoryId, minimumStockLevel } = req.body;
        const cleanCategoryId = typeof categoryId === "string"
            ? categoryId.trim()
            : "";

        const cleanSubcategoryId = typeof subcategoryId === "string"
            ? subcategoryId.trim()
            : "";

     if (!name || !sku || price === undefined || price === "" || !categoryId) {
            return res.status(400).json({
                success: false,
                message: "Product name, SKU, price & category are required"
            });
        };

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                success: false,
                message: "Price must be a valid non-negative number"
            });
        };

        if (
            minimumStockLevel !== undefined &&
            minimumStockLevel !== "" &&
            (!Number.isFinite(Number(minimumStockLevel)) || Number(minimumStockLevel) < 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Minimum stock level must be a valid non-negative number"
            });
        };

        const uploadedImages = req.files || [];
        let imageUrls = [];

        try {
            imageUrls = req.body?.imageUrls
                ? JSON.parse(req.body?.imageUrls)
                : [];
        }
        catch (error) {
            return res.status(400).json({
                success: false,
                message: "Invalid image URLs format"
            });
        };

        if (!Array.isArray(imageUrls)) {
            return res.status(400).json({
                success: false,
                message: "Image URLs must be an array"
            });
        };

        const localImages = uploadedImages.map((file) => ({
            url: `/uploads/products/${file.filename}`,
            type: "local"
        }));

        if (imageUrls.some((url) =>
            typeof url !== "string" ||
            (!url.startsWith("http://") && !url.startsWith("https://"))
        )) {
            return res.status(400).json({
                success: false,
                message: "Invalid image URL"
            });
        };

        const urlImages = imageUrls.map((url) => ({
            url,
            type: "url"
        }));

        const images = [...localImages, ...urlImages];

        if (images.length > 5) {
            return res.status(400).json({
                success: false,
                message: "Maximum 5 images are allowed per product"
            });
        };

        if (!mongoose.Types.ObjectId.isValid(cleanCategoryId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID"
            });
        };

        const existingCategory = await Category.findById(cleanCategoryId);

        if (!existingCategory) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        };

        if (subcategoryId) {
            const existingSubCategory = await Subcategory.findById(cleanSubcategoryId);

            if (!existingSubCategory) {
                return res.status(404).json({
                    success: false,
                    message: "Subcategory not found"
                });
            };

            if (existingSubCategory.categoryId.toString() !== cleanCategoryId) {
                return res.status(400).json({
                    success: false,
                    message: "Subcategory does not belong to the selected category"
                });
            };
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
            images,
            price,
            categoryId: cleanCategoryId,
            subcategoryId: cleanSubcategoryId || undefined,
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
            const activeBranches = await Branch.find({ isActive: true }).select("_id");

            const lowStockRecords = await BranchStock.find({
                branchId: { $in: activeBranches.map(branch => branch._id) },
                $expr: {
                    $lte: ["$quantity", "$minimumStockLevel"]
                }
            }).select("productId");

            filter._id = {
                $in: lowStockRecords.map(stock => stock.productId)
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

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        };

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

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        };

        const { name, sku, description, price, categoryId, subcategoryId, minimumStockLevel, existingImages: existingImagesInput } = req.body || {};
        const existingProduct = await Product.findById(id);

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        };

        const uploadedImages = req.files || [];
        let existingImages = [];

        try {
            existingImages = typeof existingImagesInput === "string"
                ? JSON.parse(existingImagesInput)
                : existingImagesInput ?? existingProduct.images;
        }
        catch (error) {
            return res.status(400).json({
                success: false,
                message: "Invalid existing images format"
            });
        };

        if (!Array.isArray(existingImages)) {
            return res.status(400).json({
                success: false,
                message: "Existing images must be an array"
            });
        };

        if (existingImages.some((image) =>
            !image ||
            typeof image.url !== "string" ||
            !["local", "url"].includes(image.type)
        )) {
            return res.status(400).json({
                success: false,
                message: "Invalid existing image data"
            });
        };

        if (existingImages.some((image) =>
            !existingProduct.images.some(
                (productImage) =>
                    productImage.url === image.url &&
                    productImage.type === image.type
            )
        )) {
            return res.status(400).json({
                success: false,
                message: "Invalid existing product image"
            });
        };

        const localImages = uploadedImages.map((file) => ({
            url: `/uploads/products/${file.filename}`,
            type: "local"
        }));

        let imageUrls = [];

        try {
            imageUrls = typeof req.body?.imageUrls === "string"
                ? JSON.parse(req.body?.imageUrls)
                : req.body?.imageUrls ?? [];
        }
        catch (error) {
            return res.status(400).json({
                success: false,
                message: "Invalid image URLs format"
            });
        };

        if (!Array.isArray(imageUrls)) {
            return res.status(400).json({
                success: false,
                message: "Image URLs must be an array"
            });
        };

        if (imageUrls.some((url) =>
            typeof url !== "string" ||
            (!url.startsWith("http://") && !url.startsWith("https://"))
        )) {
            return res.status(400).json({
                success: false,
                message: "Invalid image URL"
            });
        };

        const urlImages = imageUrls.map((url) => ({
            url,
            type: "url"
        }));

        const images = [...existingImages, ...localImages, ...urlImages];

        if (images.length > 5) {
            return res.status(400).json({
                success: false,
                message: "Maximum 5 images are allowed per product"
            });
        };

        const updateData = {};

        if (existingImagesInput !== undefined || uploadedImages.length > 0 || req.body?.imageUrls !== undefined) {
            updateData.images = images;
        };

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
            const numericPrice = Number(price);
            if (!Number.isFinite(numericPrice) || numericPrice < 0) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid product price"
                });
            };
            updateData.price = numericPrice;
        };

        if (categoryId !== undefined) {

            if (!mongoose.Types.ObjectId.isValid(categoryId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID"
                });
            };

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

            if (!mongoose.Types.ObjectId.isValid(subcategoryId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid subcategory ID"
                });
            };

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
            const numericMinimumStockLevel = Number(minimumStockLevel);
            if (!Number.isFinite(numericMinimumStockLevel) || numericMinimumStockLevel < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product minimumStockLevel"
                });
            };
            updateData.minimumStockLevel = numericMinimumStockLevel;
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

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        };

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

        const existingBranchStock = await BranchStock.findOne({
            productId: id
        });

        if (existingTransaction || existingBranchStock) {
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
