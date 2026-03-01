const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/pixieDB")
.then(() => console.log("MongoDB Connected"));

const reviewSchema = new mongoose.Schema({
    review: String,
    date: { type: Date, default: Date.now }
});

const Review = mongoose.model("Review", reviewSchema);

app.post("/add-review", async (req, res) => {
    await Review.create({ review: req.body.review });
    res.json({ message: "Review Added" });
});

app.get("/reviews", async (req, res) => {
    const reviews = await Review.find().sort({ date: -1 });
    res.json(reviews);
});

app.listen(5000, () => console.log("Server running on 5000"));