const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema(
  {
    imdbID: {
      type: String,
      required: true,
    },

    title: {
      type: String,
      default: "",
    },

    year: {
      type: String,
      default: "",
    },

    poster: {
      type: String,
      default: "",
    },

    // 🔥 INI YANG PENTING
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

// unik per user + imdbID
favoriteSchema.index({ user: 1, imdbID: 1 }, { unique: true });

module.exports = mongoose.model("Favorite", favoriteSchema);
