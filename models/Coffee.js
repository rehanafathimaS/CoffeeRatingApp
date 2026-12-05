
const mongoose = require("mongoose");

const coffeeSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    origin: {
        type: String,
        required: true
    },
    roast: {
        type: String,
        required: true
    },
    rating: {
        type: Number,
        default: 0
    },
    votes: {
        type: Number,
        default: 0
    }
});

module.exports = mongoose.model("Coffee", coffeeSchema);
