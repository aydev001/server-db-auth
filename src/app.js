const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({
    name: "Auth + Products API",
    endpoints: {
      "POST /api/auth/register": "ro'yxatdan o'tish",
      "POST /api/auth/login": "tizimga kirish",
      "GET  /api/auth/me": "profil (token kerak)",
      "GET  /api/products": "barcha mahsulotlar (ochiq)",
      "GET  /api/products/:id": "bitta mahsulot (ochiq)",
      "POST /api/products": "mahsulot qo'shish (token kerak)",
      "PUT  /api/products/:id": "mahsulotni yangilash (egasi)",
      "DELETE /api/products/:id": "mahsulotni o'chirish (egasi)",
    },
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
