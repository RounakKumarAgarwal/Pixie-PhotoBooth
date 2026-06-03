const express = require("express");
const router  = express.Router();
const Review  = require("../models/Review");

// GET /api/reviews — fetch all reviews newest first
router.get("/", async (req, res) => {
  try {
    const reviews = await Review.find().sort({ date: -1 });
    res.json(reviews);
  } catch (err) {
    console.error("Fetch reviews error:", err);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});

// POST /api/reviews — add a new review
router.post("/", async (req, res) => {
  try {
    const { review } = req.body;
    if (!review || !review.trim()) {
      return res.status(400).json({ error: "Review text is required" });
    }
    const saved = await Review.create({ review: review.trim() });
    res.status(201).json({ message: "Review added", review: saved });
  } catch (err) {
    console.error("Add review error:", err);
    res.status(500).json({ error: "Failed to add review" });
  }
});

module.exports = router;
