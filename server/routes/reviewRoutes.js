const express = require("express");
const Review = require("../models/Review");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

/* =========================================================
   PUBLIC: Get reviews for a specific movie
   GET /api/reviews/movie/:imdbID
   ========================================================= */
router.get("/movie/:imdbID", async (req, res) => {
  try {
    const { imdbID } = req.params;

    const reviews = await Review.find({ imdbID })
      .sort({ createdAt: -1 })
      .populate("user", "username name"); // optional

    return res.json(reviews);
  } catch (err) {
    console.error("GET MOVIE REVIEWS ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* =========================================================
   PROTECTED: Create review
   POST /api/reviews
   ========================================================= */
router.post("/", protect, async (req, res) => {
  try {
    const { imdbID, movieTitle, rating, reviewText } = req.body;

    if (!imdbID || !movieTitle || rating === undefined) {
      return res.status(400).json({
        message: "imdbID, movieTitle, and rating are required",
      });
    }

    const review = await Review.create({
      user: req.user._id,
      imdbID,
      movieTitle,
      rating,
      reviewText: reviewText || "",
    });

    return res.status(201).json(review);
  } catch (err) {
    console.error("CREATE REVIEW ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* =========================================================
   PROTECTED: Get my reviews
   GET /api/reviews
   ========================================================= */
router.get("/", protect, async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    return res.json(reviews);
  } catch (err) {
    console.error("GET REVIEWS ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* =========================================================
   PROTECTED: Update review
   PUT /api/reviews/:id
   ========================================================= */
router.put("/:id", protect, async (req, res) => {
  try {
    const { rating, reviewText } = req.body;

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    // Only owner can edit
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (rating !== undefined) review.rating = rating;
    if (reviewText !== undefined) review.reviewText = reviewText;

    const updated = await review.save();
    return res.json(updated);
  } catch (err) {
    console.error("UPDATE REVIEW ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* =========================================================
   PROTECTED: Delete review
   DELETE /api/reviews/:id
   ========================================================= */
router.delete("/:id", protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    // Only owner can delete
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await review.deleteOne();
    return res.json({ message: "Review deleted" });
  } catch (err) {
    console.error("DELETE REVIEW ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
