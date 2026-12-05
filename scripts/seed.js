
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");
const Coffee = require("../models/Coffee");

dotenv.config();

async function seedDatabase() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB connected!");

        const filePath = path.join(
            __dirname,
            "..",
            "data",
            "coffee_rating_seed.json"
        );

        const coffeeData = JSON.parse(
            fs.readFileSync(filePath, "utf8")
        );

        await Coffee.deleteMany({});
        await Coffee.insertMany(coffeeData);

        console.log(`${coffeeData.length} coffees added successfully!`);

        await mongoose.disconnect();
        console.log("Database connection closed.");
    } catch (error) {
        console.error("Seeding error:", error);
        await mongoose.disconnect();
        process.exitCode = 1;
    }
}

seedDatabase();
