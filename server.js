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

// IMPORTANT: Serve static files with proper MIME types
app.use(express.static(staticPath, {
  setHeaders: (res, filePath, stat) => {
    // Set proper MIME types for static files
    if (filePath.endsWith('.css')) {
      res.set('Content-Type', 'text/css; charset=utf-8');
    } else if (filePath.endsWith('.png')) {
      res.set('Content-Type', 'image/png');
    } else if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) {
      res.set('Content-Type', 'image/jpeg');
    } else if (filePath.endsWith('.gif')) {
      res.set('Content-Type', 'image/gif');
    } else if (filePath.endsWith('.svg')) {
      res.set('Content-Type', 'image/svg+xml');
    }
  }
}));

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
app.get("/api/debug", (req, res) => {
  try {
    const files = fs.readdirSync(staticPath)
      .filter(f => !f.startsWith('.'))
      .slice(0, 30);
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
// Only serve index.html for actual page requests, not for files

app.get("*", (req, res) => {
  // Check if requesting a file with an extension
  const ext = path.extname(req.path);
  if (ext) {
    // It's a file request, check if it exists
    const filePath = path.join(staticPath, req.path);
    if (fs.existsSync(filePath)) {
      return res.sendFile(filePath);
    } else {
      return res.status(404).json({ error: "File not found" });
    }
  }
  
  // It's a page route, serve index.html for SPA
  const indexPath = path.join(staticPath, "index.html");
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).json({ error: "Page not found" });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✓ Server running on port ${PORT}`);
  console.log(`✓ Static files path: ${staticPath}`);
});