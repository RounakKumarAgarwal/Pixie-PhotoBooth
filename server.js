require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files from current directory (works with Vercel)
const staticDir = process.cwd();
app.use(express.static(staticDir, {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.css')) {
      res.setHeader('Content-Type', 'text/css; charset=utf-8');
    }
  }
}));

// Serve index.html for root and any unmatched routes (SPA fallback)
app.get("/", (req, res) => {
  res.sendFile(path.join(staticDir, "index.html"));
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Atlas Connected"))
  .catch(err => console.log(err));

const reviewSchema = new mongoose.Schema({
  review: String,
  date: { type: Date, default: Date.now }
});

const Review = mongoose.model("Review", reviewSchema);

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

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));