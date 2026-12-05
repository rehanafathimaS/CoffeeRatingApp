
const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
const Coffee = require("./models/Coffee");

dotenv.config();

const app = express();

app.use(express.json());

// GET: Fetch all coffees from MongoDB
app.get("/api/coffees", async (req, res) => {
    try {
        const coffeeData = await Coffee.find();
        res.json(coffeeData);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching coffees",
            error: error.message
        });
    }
});

// POST: Submit a coffee rating
app.post("/api/coffees/:id/vote", async (req, res) => {
    try {
        const coffeeId = Number(req.params.id);
        const submittedRating = Number(req.body.rating);

        if (
            !Number.isInteger(submittedRating) ||
            submittedRating < 1 ||
            submittedRating > 5
        ) {
            return res.status(400).json({
                message: "Rating must be between 1 and 5"
            });
        }

        const coffee = await Coffee.findOne({ id: coffeeId });

        if (!coffee) {
            return res.status(404).json({
                message: "Coffee not found"
            });
        }

        coffee.rating =
            ((coffee.rating * coffee.votes) + submittedRating) /
            (coffee.votes + 1);

        coffee.votes += 1;

        await coffee.save();

        res.json(coffee);

    } catch (error) {
        res.status(500).json({
            message: "Error submitting vote",
            error: error.message
        });
    }
});

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// GET: Fetch top-rated coffees for leaderboard
app.get("/api/leaderboard", async (req, res) => {
    try {
        const topCoffees = await Coffee.find()
            .sort({ rating: -1, votes: -1 })
            .limit(5);

        res.json(topCoffees);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching leaderboard",
            error: error.message
        });
    }
});
// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 5000;

// Connect MongoDB and start server
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection error:", error);
    });
