const express = require("express");
const cors = require("cors");
const helmet = require("helmet"); // ✅ tambah
const rateLimit = require("express-rate-limit"); // ✅ tambah
require("dotenv").config();

const connectDB = require("./config/db");
const favoritesRoutes = require("./routes/favorites");

// ✅ tambah (nanti kita buat filenya)
const authRoutes = require("./routes/authRoutes");
const reviewRoutes = require("./routes/reviewRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Debug (sementara) — boleh tetap
console.log("PORT:", PORT);
console.log("MONGODB_URI exists?", !!process.env.MONGODB_URI);

// ✅ tambah security header
app.use(helmet());

// ✅ ganti cors hardcode jadi dari .env (lebih rapi untuk deployment)
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());

// ✅ tambah rate limit khusus auth
const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 20,
});
app.use("/api/auth", authLimiter, authRoutes);

// routes existing
app.use("/api/favorites", favoritesRoutes);

// ✅ tambah resource baru (CRUD utama nanti di sini)
app.use("/api/reviews", reviewRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Backend is running 🚀" });
});

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("DB connection failed:", err.message);
    process.exit(1);
  });
