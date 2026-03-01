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

// Determine static path - on Vercel, files are in process.cwd()
// Locally, they're in __dirname
let staticPath;
if (process.env.VERCEL) {
  staticPath = process.cwd();
} else {
  staticPath = path.dirname(__filename);
}

console.log(`[INFO] Static path: ${staticPath}`);
console.log(`[INFO] Environment: ${process.env.VERCEL ? 'Vercel' : 'Local'}`);

// List available files for debugging
if (!process.env.VERCEL) {
  const files = fs.readdirSync(staticPath).filter(f => !f.startsWith('.'));
  console.log(`[INFO] Files available: ${files.slice(0, 10).join(', ')}`);
}

// IMPORTANT: Serve static files with proper MIME types and cache headers
app.use(express.static(staticPath, {
  maxAge: '1d', // Cache static files for 1 day
  setHeaders: (res, filePath, stat) => {
    // Set proper MIME types and caching headers
    if (filePath.endsWith('.css')) {
      res.set('Content-Type', 'text/css; charset=utf-8');
      res.set('Cache-Control', 'public, max-age=86400');
    } else if (filePath.endsWith('.png')) {
      res.set('Content-Type', 'image/png');
      res.set('Cache-Control', 'public, max-age=86400');
    } else if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) {
      res.set('Content-Type', 'image/jpeg');
      res.set('Cache-Control', 'public, max-age=86400');
    } else if (filePath.endsWith('.gif')) {
      res.set('Content-Type', 'image/gif');
      res.set('Cache-Control', 'public, max-age=86400');
    } else if (filePath.endsWith('.svg')) {
      res.set('Content-Type', 'image/svg+xml');
      res.set('Cache-Control', 'public, max-age=86400');
    } else if (filePath.endsWith('.js')) {
      res.set('Content-Type', 'application/javascript');
      res.set('Cache-Control', 'public, max-age=259200'); // 3 days
    }
  }
}));

// Connect to MongoDB
if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("[INFO] MongoDB Atlas Connected"))
    .catch(err => console.error("[ERROR] MongoDB connection failed:", err));
}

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
    const imageFiles = files.filter(f => /\.(png|jpg|jpeg|gif|svg)$/i.test(f));
    res.json({ 
      staticPath,
      environment: process.env.VERCEL ? "Vercel" : "Local",
      cssExists: fs.existsSync(path.join(staticPath, "style.css")),
      indexExists: fs.existsSync(path.join(staticPath, "index.html")),
      mongoConnected: mongoose.connection.readyState === 1,
      totalFiles: files.length,
      imageFiles,
      allFiles: files
    });
  } catch (e) {
    res.json({ error: e.message, stack: e.stack });
  }
});

// ============== CATCH-ALL: SPA routing (MUST come LAST) ==============

app.get("*", (req, res) => {
  const ext = path.extname(req.path);
  
  // If it's a file request with an extension
  if (ext) {
    const filePath = path.join(staticPath, req.path);
    // Check if file exists
    if (fs.existsSync(filePath)) {
      return res.sendFile(filePath);
    } else {
      console.warn(`[WARN] File not found: ${filePath}`);
      return res.status(404).json({ error: "File not found", path: req.path, filePath });
    }
  }
  
  // It's a page route, serve index.html for SPA
  const indexPath = path.join(staticPath, "index.html");
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    console.error(`[ERROR] index.html not found at ${indexPath}`);
    res.status(404).json({ error: "Page not found", indexPath });
  }
});

// Error handling
app.use((err, req, res, next) => {
  console.error("[ERROR]", err);
  res.status(500).json({ error: "Internal server error" });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✓ Server running on port ${PORT}`);
  console.log(`✓ Static path: ${staticPath}`);
});