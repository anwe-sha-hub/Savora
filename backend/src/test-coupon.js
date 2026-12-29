const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Coupon = require("./models/coupon.model");

const runTest = async () => {
    try {
        await connectDB();

        const sampleCoupon = new Coupon({
            title: "20% Off on Food",
            code: "FOOD20",
            platform: "Swiggy",
            discountType: "percentage",
            discountValue: 20,
            expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            minOrderValue: 299,
            maxDiscount: 100
        });

        const savedCoupon = await sampleCoupon.save();
        console.log("Saved coupon document:");
        console.log(savedCoupon);
    } catch (error) {
        console.error("Test failed:", error.message);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.connection.close();
            console.log("MongoDB connection closed.");
        }
    }
};

runTest();
