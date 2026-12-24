const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/user.model");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_BYTES = 72;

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
        return [`Invalid value for ${error.path}.`];
    }

    return [];
};

/**
 * Register a new user.
 * POST /api/auth/register
 */
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password.trim()
        ) {
            return sendValidationError(res, ["Name, email, and password are required."]);
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return sendValidationError(res, ["Please provide a valid email address."]);
        }

        if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES) {
            return sendValidationError(res, ["Password cannot exceed 72 bytes."]);
        }

        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        const user = new User({
            name,
            email: normalizedEmail,
            password
        });

        const savedUser = await user.save();

        return res.status(201).json({
            message: "User registered successfully.",
            user: {
                _id: savedUser._id,
                name: savedUser.name,
                email: savedUser.email
            }
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return sendValidationError(res, formatMongooseErrors(error));
        }

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        console.error("Error registering user:", error.message);
        return res.status(500).json({
            message: "Failed to register user due to an internal server error."
        });
    }
};

/**
 * Authenticate a user and return a JWT.
 * POST /api/auth/login
 */
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password.trim()
        ) {
            return sendValidationError(res, ["Email and password are required."]);
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return sendValidationError(res, ["Please provide a valid email address."]);
        }

        if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES) {
            return sendValidationError(res, ["Password cannot exceed 72 bytes."]);
        }

        const user = await User.findOne({ email: normalizedEmail }).select("+password");
        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            throw new Error("JWT_SECRET is not defined in environment variables.");
        }

        const token = jwt.sign(
            { id: user._id },
            jwtSecret,
            { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
        );

        return res.status(200).json({
            message: "Login successful.",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (error) {
        console.error("Error logging in user:", error.message);
        return res.status(500).json({
            message: "Failed to login due to an internal server error."
        });
    }
};

module.exports = {
    registerUser,
    loginUser
};
