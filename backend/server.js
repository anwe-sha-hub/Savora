const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });

const app = require("./src/app");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Savora server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup aborted:", error.message);
        process.exit(1);
    }
};

startServer();