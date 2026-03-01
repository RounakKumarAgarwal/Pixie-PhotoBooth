require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files - use process.cwd() for Vercel compatibility
const staticPath = process.env.VERCEL ? process.cwd() : path.join(__dirname, ".");
app.use(express.static(staticPath));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Atlas Connected"))
  .catch(err => console.log(err));

// Debug route to verify static files
app.get("/debug/check-files", (req, res) => {
  const files = fs.readdirSync(staticPath).slice(0, 20);
  res.json({ 
    staticPath,
    environment: process.env.VERCEL ? "vercel" : "local",
    files 
  });
});

const reviewSchema = new mongoose.Schema({
  review: String,
  date: { type: Date, default: Date.now }
});

const Review = mongoose.model("Review", reviewSchema);

// API Routes
app.get("/reviews", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(500).json({ error: "Database not connected" });
    }

    const reviews = await Review.find().sort({ date: -1 });
    res.json(reviews);
  } catch (err) {
    console.error("Fetch error:", err);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});

app.post("/add-review", async (req, res) => {
  try {
    await Review.create({ review: req.body.review });
    res.json({ message: "Review Added" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to add review" });
  }
});

// Serve index.html for all other routes (SPA fallback)
app.get("*", (req, res) => {
  res.sendFile(path.join(staticPath, "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));