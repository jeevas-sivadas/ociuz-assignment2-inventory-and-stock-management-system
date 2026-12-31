import Product from "../models/Product.js";
import Supplier from "../models/Supplier.js";
import Branch from "../models/Branch.js";
import BranchStock from "../models/BranchStock.js";
import StockTransaction from "../models/StockTransaction.js";
import mongoose from "mongoose";

export default async function stockIn(req, res) {
    let session;
    try {
        const { productId, supplierId, quantity } = req.body;
        const branchId = req.user.role === "admin"
            ? req.body.branchId
            : req.user.branchId;

        if (!branchId) {
            return res.status(400).json({
                success: false,
                message: "Branch ID is required"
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
                message: "Branch is inactive"
            });
        };

        if (!productId || !supplierId || !quantity) {
            return res.status(400).json({
                success: false,
                message: "ProductId, supplierId & quantity are required"
            });
        };

        if (!Number.isFinite(quantity) || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive number"
            });
        };

        const existingProduct = await Product.findById(productId);

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        };

        const existingSupplier = await Supplier.findById(supplierId);

        if (!existingSupplier) {
            return res.status(404).json({
                success: false,
                message: "Supplier not found"
            });
        };

        if (!existingProduct.isActive) {
            return res.status(400).json({
                success: false,
                message: "Product is inactive"
            });
        };

        if (!existingSupplier.isActive) {
            return res.status(400).json({
                success: false,
                message: "Supplier is inactive"
            });
        };

        session = await mongoose.startSession();
        session.startTransaction();

        const existingBranchStock = await BranchStock.findOne({
            branchId,
            productId
        }).session(session);

        let previousStock;
        let updatedStock;

        if (existingBranchStock === null) {
            previousStock = 0;
            updatedStock = quantity;
            await BranchStock.create([{
                branchId,
                productId,
                quantity
            }], {
                session
            });
        } else {
            previousStock = existingBranchStock.quantity;
            updatedStock = previousStock + quantity;
            existingBranchStock.quantity = updatedStock;
            await existingBranchStock.save({ session });
        }

        const { id: userId } = req.user;

        await StockTransaction.create([{
            productId,
            branchId,
            supplierId,
            userId,
            type: "stock_in",
            quantity,
            previousStock,
            updatedStock
        }],
            { session }
        );

        await session.commitTransaction();

        return res.status(201).json({
            success: true,
            message: "Stock saved successfully",
        });
    }
    catch (error) {
        if (session && session.inTransaction()) {
            await session.abortTransaction();
        };

        console.error("Error adding stock:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
    finally {
        if (session) {
            await session.endSession();
        };
    };
};

export async function stockOut(req, res) {
    let session;
    try {
        const { productId, quantity } = req.body;
        const branchId = req.user.role === "admin"
            ? req.body.branchId
            : req.user.branchId;

        if (!branchId) {
            return res.status(400).json({
                success: false,
                message: "Branch ID is required"
            });
        };

        const existingBranch = await Branch.findById(branchId);

        if (!existingBranch) {
            return res.status(404).json({
                success: false,
                message: "Branch not found"
            });
        };

        if (!existingBranch.isActive) {
            return res.status(400).json({
                success: false,
                message: "Branch is inactive"
            });
        };

        if (!productId || !quantity) {
            return res.status(400).json({
                success: false,
                message: "ProductId & quantity are required"
            });
        };

        if (!Number.isFinite(quantity) || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive number"
            });
        };

        const existingProduct = await Product.findById(productId);

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        };

        if (!existingProduct.isActive) {
            return res.status(400).json({
                success: false,
                message: "Product is inactive"
            });
        };

        session = await mongoose.startSession();
        session.startTransaction();

        const existingBranchStock = await BranchStock.findOne({
            branchId,
            productId
        }).session(session);

        if (!existingBranchStock) {
            await session.abortTransaction();
            return res.status(404).json({
                success: false,
                message: "No stock found for this product in this branch"
            });
        };

        console.log("Requested quantity:", quantity);
        console.log("Available quantity:", existingBranchStock.quantity);
        console.log("Quantity type:", typeof quantity);
        console.log("Stock type:", typeof existingBranchStock.quantity);

        if (quantity > existingBranchStock.quantity) {
            await session.abortTransaction();
            return res.status(400).json({
                success: false,
                message: "Insufficient stock"
            });
        };

        const previousStock = existingBranchStock.quantity;
        const updatedStock = previousStock - quantity;
        existingBranchStock.quantity = updatedStock;
        await existingBranchStock.save({ session });
        const { id: userId } = req.user;

        await StockTransaction.create([{
            productId,
            branchId,
            userId,
            type: "stock_out",
            quantity,
            previousStock,
            updatedStock
        }],
            { session }
        );

        await session.commitTransaction();

        return res.status(201).json({
            success: true,
            message: "Stock out saved successfully",
        });
    }
    catch (error) {
        if (session && session.inTransaction()) {
            await session.abortTransaction();
        };

        console.error("Error subtracting stock:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
    finally {
        if (session) {
            await session.endSession();
        };
    };
};

export async function getStockByBranch(req, res) {
    try {
        const { branchId } = req.params;
        const existingBranch = await Branch.findById(branchId);

        if (!existingBranch) {
            return res.status(404).json({
                success: false,
                message: "Branch not found"
            });
        };

        const existingBranchStock = await BranchStock.find({
            branchId,
        }).populate("productId");

        if (existingBranchStock.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No stock found in this branch"
            });
        };
        return res.status(200).json({
            success: true,
            message: "Stock retrieved successfully",
            data: existingBranchStock
        });
    }
    catch (error) {
        console.error("Error retrieving stocks:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function getAllStocks(req, res) {
    try {
        const existingStocks = await BranchStock.find().populate("productId").populate("branchId");

        if (existingStocks.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No stock records found"
            });
        };

        return res.status(200).json({
            success: true,
            message: "All stocks retrieved successfully",
            data: existingStocks
        });
    }
    catch (error) {
        console.error("Error getting all stocks:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function getStockByProduct(req, res) {
    try {
        const { productId } = req.params;
        const existingProduct = await Product.findById(productId);

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        };

        const existingProductStock = await BranchStock.find({ productId }).populate("branchId");

        if (existingProductStock.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No stock found for this product"
            });
        };

        return res.status(200).json({
            success: true,
            message: "Stock retrieved successfully",
            data: existingProductStock
        });
    }
    catch (error) {
        console.error("Error retrieving stock:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function getTotalStockByProduct(req, res) {
    try {
        const { productId } = req.params;
        const existingProduct = await Product.findById(productId);

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        };

        const existingProductStock = await BranchStock.find({ productId });
        const totalStock = existingProductStock.reduce((total, stock) => {
            return total + stock.quantity;
        }, 0);

        return res.status(200).json({
            success: true,
            message: "Total stock retrieved successfully",
            productId,
            totalStock
        });
    }
    catch (error) {
        console.error("Error retrieving total stock:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function getLowStock(req, res) {
    try {
        const allStocks = await BranchStock.find().populate("productId").populate("branchId");
        const lowStocks = allStocks.filter((stock) => {
            return stock.quantity <= stock.minimumStockLevel;
        });

        if (lowStocks.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No low-stock records found"
            });
        };

        return res.status(200).json({
            success: true,
            message: "Low-stock records retrieved successfully",
            data: lowStocks
        });

    }
    catch (error) {
        console.error("Error retrieving low stock:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function getAllTransactions(req, res) {
    try {
        const { type, productId, branchId, startDate, endDate } = req.query;
        const endDateFilter = endDate ? new Date(endDate) : null;

        if (endDate) {
            endDateFilter.setHours(23, 59, 59, 999);
        }

        const dateFilter = (startDate || endDate) ? {
            transactionDate: {
                ...(startDate && { $gte: new Date(startDate) }),
                ...(endDate && { $lte: endDateFilter })
            }
        } : {};
        const transactions = await StockTransaction.find({
            ...(type && { type }),
            ...(productId && { productId }),
            ...(branchId && { branchId }),
            ...dateFilter
        }).populate("productId").populate("userId").populate("supplierId").populate("branchId");

        if (transactions.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No transaction records found"
            });
        };

        return res.status(200).json({
            success: true,
            message: "Transactions retrieved successfully",
            data: transactions
        });
    }
    catch (error) {
        console.error("Error retrieving transactions:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    };
};

export async function stockAdjustment(req, res) {
    let session;
    try {
        const { productId, quantity, adjustmentDirection, reason } = req.body;
        const branchId = req.user.role === "admin" ? req.body.branchId : req.user.branchId;

        if (!productId || !branchId || !quantity || !adjustmentDirection || !reason) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        };

        const existingBranch = await Branch.findById(branchId);

        if (!existingBranch) {
            return res.status(404).json({
                success: false,
                message: "Branch not found"
            });
        };

        if (!existingBranch.isActive) {
            return res.status(400).json({
                success: false,
                message: "Branch is inactive"
            });
        };

        if (!Number.isFinite(quantity) || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive number"
            });
        };

        if (adjustmentDirection !== "increase" && adjustmentDirection !== "decrease") {
            return res.status(400).json({
                success: false,
                message: "Invalid adjustment direction"
            });
        };

        const existingProduct = await Product.findById(productId);

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        };

        if (!existingProduct.isActive) {
            return res.status(400).json({
                success: false,
                message: "Product is inactive"
            });
        };

        session = await mongoose.startSession();
        session.startTransaction();
        const existingBranchStock = await BranchStock.findOne({
            branchId,
            productId
        }).session(session);

        if (!existingBranchStock) {
            await session.abortTransaction();
            return res.status(404).json({
                success: false,
                message: "No stock found in this branch"
            });
        };

        if (adjustmentDirection === "decrease" && quantity > existingBranchStock.quantity) {
            await session.abortTransaction();
            return res.status(400).json({
                success: false,
                message: "Insufficient stock for adjustment"
            });
        };


        const previousStock = existingBranchStock.quantity;
        let updatedStock;

        if (adjustmentDirection === "decrease") {
            updatedStock = previousStock - quantity;
        }
        else {
            updatedStock = previousStock + quantity;
        };

        const { id: userId } = req.user;
        existingBranchStock.quantity = updatedStock;
        await existingBranchStock.save({ session });

        await StockTransaction.create([{
            productId,
            userId,
            branchId,
            type: "adjustment",
            quantity,
            previousStock,
            updatedStock,
            adjustmentDirection,
            reason
        }],
            { session }
        );

        await session.commitTransaction();

        return res.status(201).json({
            success: true,
            message: "Stock adjusted successfully",
        });
    }
    catch (error) {
        if (session && session.inTransaction()) {
            await session.abortTransaction();
        };

        console.error("Error adjusting stock:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
    finally {
        if (session) {
            await session.endSession();
        };
    };
};

export async function stockTransfer(req, res) {
    let session;

    try {
        const { productId, fromBranchId, toBranchId, quantity } = req.body;

        if (
            !productId ||
            !fromBranchId ||
            quantity === undefined ||
            quantity === null ||
            !toBranchId
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        };

        if (
            !mongoose.Types.ObjectId.isValid(productId) ||
            !mongoose.Types.ObjectId.isValid(fromBranchId) ||
            !mongoose.Types.ObjectId.isValid(toBranchId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product or branch ID"
            });
        };

        if (
            req.user.role !== "admin" &&
            fromBranchId !== req.user.branchId?.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot transfer stock from another branch"
            });
        };

        if (!Number.isFinite(quantity) || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a positive number"
            });
        };

        if (fromBranchId === toBranchId) {
            return res.status(400).json({
                success: false,
                message: "Source and destination branches cannot be the same"
            });
        };

        const existingFromBranch = await Branch.findById(fromBranchId);

        if (!existingFromBranch) {
            return res.status(404).json({
                success: false,
                message: "Source branch not found"
            });
        };

        if (!existingFromBranch.isActive) {
            return res.status(400).json({
                success: false,
                message: "Source branch is inactive"
            });
        };

        const existingToBranch = await Branch.findById(toBranchId);

        if (!existingToBranch) {
            return res.status(404).json({
                success: false,
                message: "Destination branch not found"
            });
        };

        if (!existingToBranch.isActive) {
            return res.status(400).json({
                success: false,
                message: "Destination branch is inactive"
            });
        };

        const existingProduct = await Product.findById(productId);

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        };

        if (!existingProduct.isActive) {
            return res.status(400).json({
                success: false,
                message: "Product is inactive"
            });
        };

        session = await mongoose.startSession();
        session.startTransaction();
        const existingFromBranchStock = await BranchStock.findOne({
            branchId: fromBranchId,
            productId
        }).session(session);

        if (!existingFromBranchStock) {
            await session.abortTransaction();
            return res.status(404).json({
                success: false,
                message: "No stock found in source branch"
            });
        };

        if (quantity > existingFromBranchStock.quantity) {
            await session.abortTransaction();
            return res.status(400).json({
                success: false,
                message: "Insufficient stock in source branch"
            });
        };

        const existingToBranchStock = await BranchStock.findOne({
            branchId: toBranchId,
            productId
        }).session(session);

        const previousDestinationStock = existingToBranchStock?.quantity ?? 0;
        const updatedDestinationStock = previousDestinationStock + quantity;

        const updatedFromBranchStock = await BranchStock.findOneAndUpdate(
            {
                branchId: fromBranchId,
                productId,
                quantity: { $gte: quantity }
            },
            {
                $inc: { quantity: -quantity }
            },
            {
                new: true,
                session
            }
        );

        if (!updatedFromBranchStock) {
            throw new Error("Insufficient stock or source stock changed");
        }
        const updatedSourceStock = updatedFromBranchStock.quantity;
        const previousSourceStock = updatedSourceStock + quantity;


        if (existingToBranchStock) {
            await BranchStock.findOneAndUpdate(
                {
                    branchId: toBranchId,
                    productId
                },
                {
                    $inc: { quantity }
                },
                {
                    session
                }
            );
        }
        else {
            await BranchStock.create([{
                branchId: toBranchId,
                productId,
                quantity: updatedDestinationStock
            }], { session });
        }

        const transferId = new mongoose.Types.ObjectId();
        const { id: userId } = req.user;

        await StockTransaction.create([{
            productId,
            userId,
            branchId: fromBranchId,
            fromBranchId,
            toBranchId,
            transferId,
            type: "stock_transfer",
            quantity,
            previousStock: previousSourceStock,
            updatedStock: updatedSourceStock
        }],
            { session }
        );

        await StockTransaction.create([{
            productId,
            userId,
            branchId: toBranchId,
            fromBranchId,
            toBranchId,
            transferId,
            type: "stock_transfer",
            quantity,
            previousStock: previousDestinationStock,
            updatedStock: updatedDestinationStock
        }],
            { session }
        );

        await session.commitTransaction();

        return res.status(201).json({
            success: true,
            message: "Stock transferred successfully"
        });
    }
    catch (error) {
        if (session && session.inTransaction()) {
            await session.abortTransaction();
        }

        console.error("Error transferring stock:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Duplicate stock record detected"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
    finally {
        if (session) {
            await session.endSession();
        }
    }
};