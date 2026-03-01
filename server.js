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

// Determine static path (Vercel vs local)
const staticPath = process.env.VERCEL ? process.cwd() : path.join(__dirname, ".");

// IMPORTANT: Serve static files FIRST - this handles CSS, JS, images, etc.
// This middleware will match and serve all static files before any other routes
app.use(express.static(staticPath));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Atlas Connected"))
  .catch(err => console.log("MongoDB error:", err));

// Define schema and model
const reviewSchema = new mongoose.Schema({
  review: String,
  date: { type: Date, default: Date.now }
});

const Review = mongoose.model("Review", reviewSchema);

// ============== API ROUTES (must come BEFORE catch-all) ==============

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
    const newReview = await Review.create({ review: req.body.review });
    res.json({ message: "Review Added", review: newReview });
  } catch (err) {
    console.log("Add review error:", err);
    res.status(500).json({ error: "Failed to add review" });
  }
});

// Debug endpoint
app.get("/debug/check-files", (req, res) => {
  try {
    const files = fs.readdirSync(staticPath)
      .filter(f => !f.startsWith('.'))
      .slice(0, 20);
    res.json({ 
      staticPath,
      environment: process.env.VERCEL ? "vercel" : "local",
      cssExists: fs.existsSync(path.join(staticPath, "style.css")),
      indexExists: fs.existsSync(path.join(staticPath, "index.html")),
      files
    });
  } catch (e) {
    res.json({ error: e.message, staticPath });
  }
});

// ============== CATCH-ALL: SPA routing (MUST come LAST) ==============

app.get("*", (req, res) => {
  const indexPath = path.join(staticPath, "index.html");
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).json({ error: "Not found" });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✓ Server running on port ${PORT}`);
  console.log(`✓ Static files path: ${staticPath}`);
});