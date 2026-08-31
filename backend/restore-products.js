require("dotenv").config({ path: "./.env" });
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const mongoose = require("mongoose");
const Product = require("./models/Product");

function loadOriginalProducts() {
  const dataPath = path.resolve(__dirname, "../frontend/js/data.js");
  const source = fs.readFileSync(dataPath, "utf8");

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

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const originals = loadOriginalProducts();
    const current = await Product.find({}).lean();

    console.log("ORIGINAL_COUNT", originals.length);
    console.log("CURRENT_COUNT", current.length);

    const needsRestore = current.length !== originals.length || current.some((p) => !originals.some((o) => o.name === p.name));

    if (needsRestore) {
      await Product.deleteMany({});
      const inserted = await Product.insertMany(originals);
      console.log("RESTORED_COUNT", inserted.length);
    } else {
      console.log("ALREADY_MATCHES");
    }

    const finalProducts = await Product.find({}).limit(5).lean();
    console.log("FINAL_SAMPLE", finalProducts.map((p) => ({ name: p.name, category: p.category, price: p.price })));
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();
