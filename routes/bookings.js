const express = require("express");
const router  = express.Router();
const Booking = require("../models/Booking");

// POST /api/bookings — submit a booking enquiry
router.post("/", async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required" });
    }
    const booking = await Booking.create(req.body);
    res.status(201).json({ message: "Booking request received!", booking });
  } catch (err) {
    console.error("Booking error:", err);
    res.status(500).json({ error: "Failed to submit booking" });
  }
});

module.exports = router;
