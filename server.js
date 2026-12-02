require("dotenv").config();

const express = require("express");
const path = require("path");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json({ limit: "7mb" }));

// Serve frontend
app.use(express.static(path.join(__dirname, "public")));

// MongoDB Item Schema
const itemSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    location: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String,
        enum: ["Lost", "Found"],
        required: true
    },
    date: {
        type: String,
        required: true
    },
    contact: {
        type: String,
        required: true,
        trim: true
    },
    imageDataUrl: {
        type: String,
        default: null
    }
}, {
    timestamps: true
});

const Item = mongoose.model("Item", itemSchema);

// GET all items
app.get("/api/items", async (req, res) => {
    try {
        const items = await Item.find().sort({ createdAt: -1 });
        res.json(items);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Could not retrieve items."
        });
    }
});

// POST new item
app.post("/api/items", async (req, res) => {
    try {
        const {
            title,
            description,
            location,
            type,
            date,
            contact,
            imageDataUrl
        } = req.body;

        if (
            typeof title !== "string" ||
            typeof description !== "string" ||
            typeof location !== "string" ||
            typeof type !== "string" ||
            typeof date !== "string" ||
            typeof contact !== "string" ||
            !title.trim() ||
            !description.trim() ||
            !location.trim() ||
            !date.trim() ||
            !contact.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (imageDataUrl !== undefined && imageDataUrl !== null && imageDataUrl !== "") {
            const imageMatch = typeof imageDataUrl === "string"
                ? imageDataUrl.match(/^data:image\/(jpeg|png|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/)
                : null;
            const imageBytes = imageMatch
                ? Math.floor(imageMatch[2].length * 3 / 4) - (imageMatch[2].endsWith("==") ? 2 : imageMatch[2].endsWith("=") ? 1 : 0)
                : Infinity;

            if (!imageMatch || imageBytes > 5 * 1024 * 1024) {
                return res.status(400).json({
                    success: false,
                    message: "Image must be a JPG, PNG, WebP, or GIF no larger than 5 MB."
                });
            }
        }
        if (!["Lost", "Found"].includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Type must be Lost or Found."
            });
        }

        const newItem = await Item.create({
            title: title.trim(),
            description: description.trim(),
            location: location.trim(),
            type,
            date: date.trim(),
            contact: contact.trim(),
            imageDataUrl: imageDataUrl || null
        });

        res.status(201).json({
            success: true,
            message: "Item added successfully.",
            item: newItem
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Could not save item."
        });
    }
});

// Invalid JSON handler
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && "body" in err) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body."
        });
    }

    next(err);
});

// Connect MongoDB and start server
async function startServer() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing from environment variables.");
        }

        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected successfully!");

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Campus Lost & Found running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();