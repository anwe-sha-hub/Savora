const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

/**
 * Protect routes by verifying the Bearer JWT and attaching the user to req.user.
 */
const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authorization token missing or malformed."
            });
        }

        const token = authHeader.slice(7).trim();
        if (!token) {
            return res.status(401).json({
                message: "Authorization token missing or malformed."
            });
        }

        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            console.error("Auth middleware error: JWT_SECRET is not defined.");
            return res.status(500).json({
                message: "Authentication configuration error."
            });
        }

        let decoded;
        try {
            decoded = jwt.verify(token, jwtSecret);
        } catch (error) {
            return res.status(401).json({
                message: "Invalid or expired token."
            });
        }

        if (!decoded || !decoded.id) {
            return res.status(401).json({
                message: "Invalid or expired token."
            });
        }

        const user = await User.findById(decoded.id).select("-password");
        if (!user) {
            return res.status(401).json({
                message: "User no longer exists."
            });
        }

        req.user = user;
        return next();
    } catch (error) {
        console.error("Auth middleware error:", error.message);
        return res.status(500).json({
            message: "Failed to authenticate request due to an internal server error."
        });
    }
};

module.exports = protect;
