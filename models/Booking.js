const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  email:     { type: String },
  phone:     { type: String },
  event:     { type: String },
  date:      { type: String },
  city:      { type: String },
  message:   { type: String },
  position:  { type: String },           // for career applications
  type:      { type: String, default: "booking" }, // "booking" or "career_application"
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Booking", bookingSchema);
