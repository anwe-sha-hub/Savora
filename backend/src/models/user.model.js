const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required."],
            trim: true,
            minlength: [2, "Name must be at least 2 characters long."],
            maxlength: [80, "Name cannot exceed 80 characters."]
        },
        email: {
            type: String,
            required: [true, "Email is required."],
            trim: true,
            lowercase: true,
            unique: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address."]
        },
        password: {
            type: String,
            required: [true, "Password is required."],
            minlength: [8, "Password must be at least 8 characters long."],
            validate: {
                validator: (value) =>
                    typeof value === "string" &&
                    value.trim().length > 0 &&
                    Buffer.byteLength(value, "utf8") <= 72,
                message: (props) => {
                    if (typeof props.value !== "string" || props.value.trim().length === 0) {
                        return "Password cannot be empty or whitespace only.";
                    }
                    return "Password cannot exceed 72 bytes.";
                }
            },
            select: false
        }
    },
    {
        timestamps: true
    }
);

userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 12);
});

module.exports = mongoose.model("User", userSchema);
