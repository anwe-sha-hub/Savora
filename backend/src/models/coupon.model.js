const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Coupon title is required."],
            trim: true,
            minlength: [2, "Coupon title must be at least 2 characters long."],
            maxlength: [120, "Coupon title cannot exceed 120 characters."]
        },
        code: {
            type: String,
            trim: true,
            uppercase: true,
            maxlength: [50, "Coupon code cannot exceed 50 characters."]
        },
        platform: {
            type: String,
            required: [true, "Platform name is required."],
            trim: true,
            minlength: [2, "Platform name must be at least 2 characters long."],
            maxlength: [60, "Platform name cannot exceed 60 characters."]
        },
        category: {
            type: String,
            trim: true,
            enum: {
                values: [
                    "Food",
                    "Groceries",
                    "Fashion",
                    "Electronics",
                    "Beauty",
                    "Travel",
                    "Lifestyle",
                    "Payments & Banking"
                ],
                message:
                    "Category must be one of: Food, Groceries, Fashion, Electronics, Beauty, Travel, Lifestyle, or Payments & Banking."
            },
            default: "Lifestyle"
        },
        discountType: {
            type: String,
            required: [true, "Discount type is required."],
            trim: true,
            lowercase: true,
            enum: {
                values: ["percentage", "flat"],
                message: "Discount type must be either 'percentage' or 'flat'."
            }
        },
        discountValue: {
            type: Number,
            required: [true, "Discount value is required."],
            min: [0.01, "Discount value must be greater than 0."],
            validate: {
                validator: function (value) {
                    if (typeof value !== "number" || !Number.isFinite(value)) {
                        return false;
                    }
                    if (this.discountType === "percentage") {
                        return value <= 100;
                    }
                    return true;
                },
                message: function (props) {
                    if (typeof props.value !== "number" || !Number.isFinite(props.value)) {
                        return "Discount value must be a finite number.";
                    }
                    return "Percentage discount cannot exceed 100.";
                }
            }
        },
        expiryDate: {
            type: Date,
            required: [true, "Expiry date is required."],
            validate: {
                validator: (value) => value instanceof Date && !Number.isNaN(value.getTime()),
                message: "Expiry date must be a valid date."
            }
        },
        minOrderValue: {
            type: Number,
            min: [0, "Minimum order value cannot be negative."],
            default: 0,
            validate: {
                validator: (value) => typeof value === "number" && Number.isFinite(value),
                message: "Minimum order value must be a finite number."
            }
        },
        maxDiscount: {
            type: Number,
            min: [0, "Maximum discount cannot be negative."],
            validate: {
                validator: (value) => typeof value === "number" && Number.isFinite(value),
                message: "Maximum discount must be a finite number."
            }
        },
        isUsed: {
            type: Boolean,
            default: false,
            validate: {
                validator: (value) => typeof value === "boolean",
                message: "isUsed must be a boolean."
            }
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User ID is required."],
            index: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Coupon", couponSchema);
