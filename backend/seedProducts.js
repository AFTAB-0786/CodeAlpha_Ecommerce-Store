const fs = require("fs");
const path = require("path");
const vm = require("vm");
const mongoose = require("mongoose");
const Product = require("./models/Product");

function loadOriginalProducts() {
  const sourcePath = path.resolve(__dirname, "../frontend/js/data.js");
  const source = fs.readFileSync(sourcePath, "utf8");

  const wrapped = `${source}\n; globalThis.__shopverseCatalog = { MOCK_PRODUCTS, CATEGORIES };`;
  const context = {
    globalThis: {},
    window: {},
    console,
    localStorage: {
      getItem: () => null,
      setItem: () => {},
    },
  };

  context.globalThis = context;
  vm.runInNewContext(wrapped, context);

  const products = Array.isArray(context.globalThis.__shopverseCatalog?.MOCK_PRODUCTS)
    ? context.globalThis.__shopverseCatalog.MOCK_PRODUCTS
    : [];

  return products.map((product) => ({
    name: product.name,
    price: Number(product.price) || 0,
    mrp: Number(product.mrp) || Number(product.price) || 0,
    description: product.description || "",
    image: Array.isArray(product.images) && product.images[0] ? product.images[0] : product.image || "",
    images: Array.isArray(product.images) ? product.images : [product.image || ""],
    brand: product.brand || "ShopVerse Basics",
    category: product.category || "Others",
    rating: Number(product.rating) || 4,
    reviews: Number(product.reviews) || 0,
    tag: product.tag || null,
    inStock: product.inStock !== false,
    stock: Number(product.stock) || 0,
  }));
}

async function seedOriginalProducts() {
  const defaultProducts = loadOriginalProducts();
  const existingProducts = await Product.find({}).lean();
  const currentNames = existingProducts.map((p) => p.name);

  if (
    existingProducts.length !== defaultProducts.length ||
    existingProducts.some((product) => !defaultProducts.some((p) => p.name === product.name))
  ) {
    await Product.deleteMany({});
    const inserted = await Product.insertMany(defaultProducts);
    console.log(`Restored ${inserted.length} original products to MongoDB.`);
    return inserted;
  }

  console.log(`MongoDB already contains the original product catalog (${existingProducts.length} products).`);
  return existingProducts;
}

if (require.main === module) {
  require("dotenv").config({ path: path.resolve(__dirname, ".env") });

  mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
      await seedOriginalProducts();
      await mongoose.disconnect();
    })
    .catch((error) => {
      console.error("Product seeding failed:", error);
      process.exit(1);
    });
}

module.exports = {
  loadOriginalProducts,
  seedOriginalProducts,
};
