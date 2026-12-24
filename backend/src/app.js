const express = require("express");
const cors = require("cors");
const couponRoutes = require("./routers/coupon.routes");
const authRoutes = require("./routers/auth.routes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/coupons", couponRoutes);
app.use("/api/auth", authRoutes);

// Test route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to CouponVault API!"
    });
});

// 404 handler for unmatched routes
app.use((req, res) => {
    return res.status(404).json({
        message: "Route not found."
    });
});

// Global error handler
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON payload."
        });
    }

    console.error("Unhandled error:", err.message);
    return res.status(500).json({
        message: "Internal server error."
    });
});

module.exports = app;