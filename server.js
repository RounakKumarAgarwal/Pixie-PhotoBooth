require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Atlas Connected"))
.catch(err => console.log(err));


const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

app.get("/", (req, res) => {
  res.send("Backend is live 🚀");
});

// mongoose.connect("mongodb+srv://pixieUser:Pixie1032026@cluster0.3ccret1.mongodb.net/pixieDB?retryWrites=true&w=majority")
// .then(() => console.log("MongoDB Atlas Connected"))
// .catch(err => console.log(err));
// mongoose.connect("mongodb://127.0.0.1:27017/pixieDB")
// .then(() => console.log("MongoDB Connected"));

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

// app.listen(5000, () => console.log("Server running on 5000"));