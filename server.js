require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Atlas Connected"))
.catch(err => console.log(err));

// Root route
app.get("/", (req, res) => {
  res.send("Backend is live 🚀");
});

// Schema
const reviewSchema = new mongoose.Schema({
  review: String,
  date: { type: Date, default: Date.now }
});

const Review = mongoose.model("Review", reviewSchema);

// Add review
app.post("/add-review", async (req, res) => {
  try {
    await Review.create({ review: req.body.review });
    res.json({ message: "Review Added" });
  } catch (error) {
    res.status(500).json({ error: "Failed to add review" });
  }
});

// Get reviews
app.get("/reviews", async (req, res) => {
  try {
    const reviews = await Review.find().sort({ date: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});

// Listen at END (VERY IMPORTANT)
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});