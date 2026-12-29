const mongoose = require("mongoose");
const Coupon = require("../models/coupon.model");

const sendValidationError = (res, errors, fallbackMessage = "Validation failed.") => {
    return res.status(400).json({
        message: errors.length === 1 ? errors[0] : fallbackMessage,
        errors
    });
};

const formatMongooseErrors = (error) => {
    if (error.name === "ValidationError") {
        return Object.values(error.errors).map((err) =>
            err.name === "CastError"
                ? `Invalid value for ${err.path}.`
                : err.message
        );
    }

    if (error.name === "CastError") {
        return [
            error.path === "_id"
                ? "Invalid coupon ID format."
                : `Invalid value for ${error.path}.`
        ];
    }

    return [];
};

/**
 * Create and save a new coupon.
 * POST /api/coupons
 */
const createCoupon = async (req, res) => {
    try {
        const {
            title,
            code,
            platform,
            category,
            discountType,
            discountValue,
            expiryDate,
            minOrderValue,
            maxDiscount,
            isUsed
        } = req.body || {};

        if (typeof expiryDate === "boolean") {
            return sendValidationError(res, ["Expiry date must be a valid date."]);
        }

        const couponData = {
            title,
            code,
            platform,
            discountType,
            discountValue,
            expiryDate,
            minOrderValue,
            isUsed,
            userId: req.user._id
        };

        if (category !== undefined && category !== "") {
            couponData.category = category;
        }

        if (maxDiscount !== undefined && maxDiscount !== null && maxDiscount !== "") {
            couponData.maxDiscount = maxDiscount;
        }

        const coupon = new Coupon(couponData);

        const savedCoupon = await coupon.save();

        return res.status(201).json({
            message: "Coupon created successfully.",
            coupon: savedCoupon
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return sendValidationError(res, formatMongooseErrors(error));
        }

        console.error("Error creating coupon:", error.message);
        return res.status(500).json({
            message: "Failed to create coupon due to an internal server error."
        });
    }
};

/**
 * Fetch all coupons.
 * GET /api/coupons
 */
const getAllCoupons = async (req, res) => {
    try {
        const coupons = await Coupon.find({ userId: req.user._id });

        return res.status(200).json({
            count: coupons.length,
            coupons
        });
    } catch (error) {
        console.error("Error fetching coupons:", error.message);
        return res.status(500).json({
            message: "Failed to fetch coupons due to an internal server error."
        });
    }
};

/**
 * Fetch a single coupon by ID.
 * GET /api/coupons/:id
 */
const getCouponById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return sendValidationError(res, ["Invalid coupon ID format."]);
        }

        const coupon = await Coupon.findOne({ _id: id, userId: req.user._id });

        if (!coupon) {
            return res.status(404).json({
                message: "Coupon not found."
            });
        }

        return res.status(200).json({
            coupon
        });
    } catch (error) {
        if (error.name === "CastError") {
            return sendValidationError(res, formatMongooseErrors(error));
        }

        console.error("Error fetching coupon by ID:", error.message);
        return res.status(500).json({
            message: "Failed to fetch coupon due to an internal server error."
        });
    }
};

/**
 * Update an existing coupon by ID.
 * PATCH /api/coupons/:id
 */
const updateCoupon = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return sendValidationError(res, ["Invalid coupon ID format."]);
        }

        const allowedFields = [
            "title",
            "code",
            "platform",
            "category",
            "discountType",
            "discountValue",
            "expiryDate",
            "minOrderValue",
            "maxDiscount",
            "isUsed"
        ];

        const body = req.body || {};
        const updates = {};
        let clearMaxDiscount = false;

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(body, field) && body[field] !== undefined) {
                if (field === "maxDiscount" && (body[field] === null || body[field] === "")) {
                    clearMaxDiscount = true;
                } else {
                    updates[field] = body[field];
                }
            }
        }

        if (Object.keys(updates).length === 0 && !clearMaxDiscount) {
            return sendValidationError(res, ["No valid editable fields provided for update."]);
        }

        if (typeof updates.expiryDate === "boolean") {
            return sendValidationError(res, ["Expiry date must be a valid date."]);
        }

        const coupon = await Coupon.findOne({ _id: id, userId: req.user._id });

        if (!coupon) {
            return res.status(404).json({
                message: "Coupon not found."
            });
        }

        Object.assign(coupon, updates);
        if (clearMaxDiscount) {
            coupon.maxDiscount = undefined;
        }
        const updatedCoupon = await coupon.save();

        return res.status(200).json({
            message: "Coupon updated successfully.",
            coupon: updatedCoupon
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return sendValidationError(res, formatMongooseErrors(error));
        }

        console.error("Error updating coupon:", error.message);
        return res.status(500).json({
            message: "Failed to update coupon due to an internal server error."
        });
    }
};

/**
 * Delete an existing coupon by ID.
 * DELETE /api/coupons/:id
 */
const deleteCoupon = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return sendValidationError(res, ["Invalid coupon ID format."]);
        }

        const deletedCoupon = await Coupon.findOneAndDelete({
            _id: id,
            userId: req.user._id
        });

        if (!deletedCoupon) {
            return res.status(404).json({
                message: "Coupon not found."
            });
        }

        return res.status(200).json({
            message: "Coupon deleted successfully.",
            coupon: deletedCoupon
        });
    } catch (error) {
        if (error.name === "CastError") {
            return sendValidationError(res, formatMongooseErrors(error));
        }

        console.error("Error deleting coupon:", error.message);
        return res.status(500).json({
            message: "Failed to delete coupon due to an internal server error."
        });
    }
};

module.exports = {
    createCoupon,
    getAllCoupons,
    getCouponById,
    updateCoupon,
    deleteCoupon
};
