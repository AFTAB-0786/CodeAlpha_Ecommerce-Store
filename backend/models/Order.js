const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String },
    userId: { type: String },
    items: [
      {
        id: String,
        name: String,
        price: Number,
        mrp: Number,
        qty: Number,
        image: String,
      },
    ],
    shippingAddress: {
      name: String,
      mobile: String,
      address: String,
      city: String,
      state: String,
      pincode: String,
      type: String,
    },
    paymentMethod: { type: String, default: "upi" },
    paymentStatus: { type: String, default: "completed" },
    subtotal: { type: Number },
    discount: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    totalAmount: { type: Number },
    status: { type: String, default: "Confirmed" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);