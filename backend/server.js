const dns = require("dns");
try {
  dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);
} catch (e) {}

const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const authMiddleware = require("./middleware/authMiddleware");
const Product = require("./models/Product");
const { loadOriginalProducts } = require("./seedProducts");

const app = express();
const PORT = process.env.PORT || 5000;
let isMongoConnected = false;

// ================= MIDDLEWARE =================
app.use(express.json());
app.use(cors());

// ================= ROOT REDIRECT TO LOGIN =================
app.get("/", (req, res) => {
  res.redirect("/pages/login.html");
});

// ================= STATIC FRONTEND =================
app.use(express.static(path.join(__dirname, "../frontend")));

// ================= USER ROUTES =================
const userRoutes = require("./routes/userRoutes");
app.use("/api/users", userRoutes);

// ================= PROTECTED ROUTE =================
app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({
    message: "Access granted ✅",
    user: req.user
  });
});

// ================= PRODUCT CATALOG RESTORE =================
async function ensureProductCatalog() {
  try {
    const originalProducts = loadOriginalProducts();
    const currentProducts = await Product.find({}).lean();
    const hasMismatch =
      currentProducts.length !== originalProducts.length ||
      currentProducts.some((product) => !originalProducts.some((p) => p.name === product.name));

    if (hasMismatch) {
      await Product.deleteMany({});
      const inserted = await Product.insertMany(originalProducts);
      console.log(`Restored ${inserted.length} original products to MongoDB.`);
      return;
    }

    console.log(`MongoDB catalog is valid (${currentProducts.length} products).`);
  } catch (err) {
    console.error("Error checking catalog:", err.message);
  }
}

// ================= PRODUCT ROUTES =================

// ADD PRODUCT
app.post("/api/products", async (req, res) => {
  try {
    if (isMongoConnected) {
      const product = new Product(req.body);
      await product.save();
      return res.json(product);
    }
    res.json({ msg: "Product saved in local mock mode", product: req.body });
  } catch (err) {
    res.status(500).json({ msg: "Error adding product" });
  }
});

// GET ALL PRODUCTS
app.get("/api/products", async (req, res) => {
  try {
    if (isMongoConnected) {
      const products = await Product.find();
      return res.json(products);
    }
    const fallbackProducts = loadOriginalProducts();
    res.json(fallbackProducts);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching products" });
  }
});

// GET SINGLE PRODUCT
app.get("/api/products/:id", async (req, res) => {
  try {
    if (isMongoConnected) {
      const product = await Product.findById(req.params.id);
      if (product) return res.json(product);
    }
    const fallbackProducts = loadOriginalProducts();
    const found = fallbackProducts.find(p => String(p.id) === req.params.id || String(p._id) === req.params.id || p.name === req.params.id);
    if (found) return res.json(found);
    res.status(404).json({ msg: "Product not found" });
  } catch (err) {
    res.status(500).json({ msg: "Error fetching product" });
  }
});

// ================= ORDER ROUTES =================
const orderRoutes = require("./routes/orderRoutes");
app.use("/api/orders", orderRoutes);

// ================= ERROR HANDLING =================
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err.stack || err);
  res.status(500).json({ error: "Internal Server Error" });
});

process.on("uncaughtException", (err) => {
  console.warn("⚠️ Process warning (uncaughtException):", err.message);
});
process.on("unhandledRejection", (reason) => {
  console.warn("⚠️ Process warning (unhandledRejection):", reason);
});

// ================= SERVER START =================
let serverStarted = false;
function startServer() {
  if (serverStarted) return;
  serverStarted = true;
  app.listen(PORT, () => {
    console.log("\n==================================================");
    console.log(`🚀 ShopVerse is live!`);
    console.log(`🛍️  Frontend Web App : http://localhost:${PORT}`);
    console.log(`📡 API Endpoints     : http://localhost:${PORT}/api/products`);
    console.log("==================================================\n");
  });
}

mongoose.connection.on("error", (err) => {
  console.warn("⚠️ MongoDB connection notice:", err.message);
});

startServer();
setInterval(() => {}, 1000 * 60 * 60);

if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 4000 })
    .then(async () => {
      isMongoConnected = true;
      console.log("MongoDB Connected ✅");
      await ensureProductCatalog();
    })
    .catch((err) => {
      console.warn("⚠️ MongoDB notice (running in fallback mock mode):", err.message);
    });
}