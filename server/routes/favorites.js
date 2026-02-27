const express = require("express");
const router = express.Router();

const Favorite = require("../models/Favorite");
const { protect } = require("../middleware/authMiddleware");

/*
========================================
GET - Ambil favorites milik user login
========================================
*/
router.get("/", protect, async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json(favorites);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/*
========================================
POST - Tambah favorite
========================================
*/
router.post("/", protect, async (req, res) => {
  try {
    const { imdbID, title, year, poster } = req.body;

    if (!imdbID) {
      return res.status(400).json({ message: "imdbID is required" });
    }

    // Cek duplicate berdasarkan user + imdbID
    const existing = await Favorite.findOne({
      user: req.user._id,
      imdbID,
    });

    if (existing) {
      return res.status(200).json(existing);
    }

    const created = await Favorite.create({
      imdbID,
      title: title || "",
      year: year || "",
      poster: poster || "",
      user: req.user._id,
    });

    res.status(201).json(created);
  } catch (err) {
    // Handle duplicate key error (race condition safety)
    if (err.code === 11000) {
      const existing = await Favorite.findOne({
        user: req.user._id,
        imdbID: req.body.imdbID,
      });
      return res.status(200).json(existing);
    }

    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/*
========================================
PUT - Update favorite (FULL CRUD)
========================================
*/
router.put("/:id", protect, async (req, res) => {
  try {
    const { title, year, poster } = req.body;

    // Minimal validation
    if (title === undefined && year === undefined && poster === undefined) {
      return res.status(400).json({
        message: "At least one field (title/year/poster) is required to update",
      });
    }

    const updated = await Favorite.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id, // 🔐 hanya update milik sendiri
      },
      {
        ...(title !== undefined ? { title: String(title) } : {}),
        ...(year !== undefined ? { year: String(year) } : {}),
        ...(poster !== undefined ? { poster: String(poster) } : {}),
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updated) {
      return res.status(404).json({ message: "Not found" });
    }

    res.status(200).json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

/*
========================================
DELETE - Hapus favorite milik sendiri
========================================
*/
router.delete("/:id", protect, async (req, res) => {
  try {
    const deleted = await Favorite.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Not found" });
    }

    res.status(200).json({ message: "Deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
