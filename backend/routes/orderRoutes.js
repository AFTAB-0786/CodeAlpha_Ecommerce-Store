const express = require("express");
const router = express.Router();
const Order = require("../models/Order");

// Create Order
router.post("/", async (req, res) => {
  try {
    const orderData = req.body;
    if (!orderData.orderId) {
      orderData.orderId = "SV" + Date.now().toString(36).toUpperCase();
    }
    const order = new Order(orderData);
    const saved = await order.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all orders (or filter by userId)
router.get("/", async (req, res) => {
  try {
    const filter = req.query.userId ? { userId: req.query.userId } : {};
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const mongoose = require("mongoose");

// Delete Order
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const isObjectId = mongoose.Types.ObjectId.isValid(id) && id.length === 24;
    const query = isObjectId ? { $or: [{ _id: id }, { orderId: id }] } : { orderId: id };
    const deleted = await Order.findOneAndDelete(query);
    if (!deleted) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json({ message: "Order deleted successfully", order: deleted });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;