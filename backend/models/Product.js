const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  mrp: Number,
  description: String,
  image: String,
  images: [String],
  brand: String,
  category: String,
  rating: Number,
  reviews: Number,
  tag: String,
  inStock: Boolean,
  stock: Number,
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);