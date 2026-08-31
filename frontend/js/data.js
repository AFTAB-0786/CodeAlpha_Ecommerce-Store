const API_BASE = "http://localhost:5000/api";

const unsplash = (id, w = 600, h = 600) =>
  `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&auto=format&q=80`;

const CATEGORIES = [
  { name: "Electronics", icon: "📱", tagline: "Latest gadgets" },
  { name: "Fashion", icon: "👕", tagline: "Trendy styles" },
  { name: "Footwear", icon: "👟", tagline: "Step in style" },
  { name: "Home", icon: "🛋️", tagline: "Cozy living" },
  { name: "Accessories", icon: "👜", tagline: "Complete the look" },
];

const MOCK_PRODUCTS = [
  {
    id: "el1",
    name: "Galaxy X12 5G (128 GB, Midnight Black)",
    brand: "SamTech",
    category: "Electronics",
    price: 27999,
    mrp: 39999,
    rating: 4.4,
    reviews: 18234,
    images: [unsplash("photo-1511707171634-5f897ff02aa9"), unsplash("photo-1510557880182-3d4d3cba35a5"), unsplash("photo-1580910051074-3eb694886505")],
    description:
      "Meet the Galaxy X12 — a flagship-grade smartphone with a stunning 6.5-inch Super AMOLED display, blazing 5G connectivity and a 50MP quad camera. Powered by the OctaMax processor with 8GB RAM, it handles gaming and multitasking effortlessly.",
    highlights: ["6.5\" Super AMOLED display", "50MP quad camera", "5000mAh battery with 33W fast charge", "In-display fingerprint sensor", "5G dual-SIM support"],
    specs: {
      "Display": "6.5\" Super AMOLED, 1080x2400",
      "Processor": "OctaMax 2.8GHz Octa-core",
      "RAM": "8GB | 128GB storage",
      "Camera": "50MP + 12MP + 5MP | 32MP front",
      "Battery": "5000mAh, 33W fast charge",
      "OS": "Android 14, OneOS 6",
      "Warranty": "1 year brand warranty",
    },
    stock: 36,
    inStock: true,
    tag: "bestseller",
  },

  {
    id: "el3",
    name: "UltraBook Pro 14\" Laptop (16GB/512GB)",
    brand: "Innova",
    category: "Electronics",
    price: 64999,
    mrp: 89999,
    rating: 4.6,
    reviews: 3211,
    images: [unsplash("photo-1496181133206-80ce9b88a853"), unsplash("photo-1593642632823-8f785ba67e45"), unsplash("photo-1541807084-5c52b6b3adef")],
    description:
      "A feather-light ultrabook that means business. The UltraBook Pro packs a vibrant 14-inch 2.8K display, a 12th-gen quad-core CPU and all-day battery life — perfect for creators and professionals on the move.",
    highlights: ["2.8K 14\" AMOLED display", "16GB RAM / 512GB SSD", "9-hour battery life", "Metal body, 1.1kg", "Backlit keyboard"],
    specs: {
      "Display": "14\" 2.8K AMOLED",
      "Processor": "QuadForce i7 (12th gen)",
      "RAM": "16GB LPDDR5",
      "Storage": "512GB NVMe SSD",
      "Battery": "9 hours video playback",
      "Weight": "1.1kg",
      "Warranty": "1 year onsite warranty",
    },
    stock: 8,
    inStock: true,
    tag: "new",
  },
  {
    id: "el4",
    name: "StudioHead Wireless Headphones",
    brand: "SoundBar",
    category: "Electronics",
    price: 3499,
    mrp: 6999,
    rating: 4.3,
    reviews: 6870,
    images: [unsplash("photo-1505740420928-5e560c06d30e"), unsplash("photo-1583394838336-acd977736f90"), unsplash("photo-1546435770-a3e426bf472b")],
    description:
      "Bass-forward sound with a plush over-ear fit. StudioHead headphones feature active noise cancellation, a foldable design and a built-in mic for hands-free calls.",
    highlights: ["40hr battery with ANC", "Foldable + travel pouch", "Deep bass 40mm drivers", "Built-in mic & controls", "Multipoint Bluetooth 5.2"],
    specs: {
      "Driver": "40mm dynamic",
      "Battery": "40 hours",
      "ANC": "Feed-forward ANC",
      "Connectivity": "Bluetooth 5.2 / 3.5mm AUX",
      "Charging": "USB-C fast charge",
      "Warranty": "1 year brand warranty",
    },
    stock: 54,
    inStock: true,
    tag: null,
  },
  {
    id: "el5",
    name: "Pulse Smart Watch S2 (AMOLED)",
    brand: "Pulse",
    category: "Electronics",
    price: 2999,
    mrp: 5999,
    rating: 4.1,
    reviews: 15403,
    images: [unsplash("photo-1546868871-7041f2a55e12"), unsplash("photo-1523275335684-37898b6baf30"), unsplash("photo-1544117519-31a4b719223d")],
    description:
      "Track your fitness in style. The Pulse S2 features a bright AMOLED display, 24/7 heart-rate and SpO2 monitoring, and 120+ sport modes with a battery that lasts up to 10 days.",
    highlights: ["1.43\" AMOLED display", "10-day battery", "Bluetooth calling", "SpO2, HR, sleep tracking", "120+ sport modes"],
    specs: {
      "Display": "1.43\" AMOLED, 466x466",
      "Battery": "10 days typical use",
      "Sensors": "HR, SpO2, accelerometer",
      "Calling": "Bluetooth calling",
      "Waterproof": "5ATM",
      "Warranty": "1 year brand warranty",
    },
    stock: 200,
    inStock: true,
    tag: "deal",
  },
  {
    id: "fa1",
    name: "Classic Cotton Crew T-Shirt (Pack of 2)",
    brand: "UrbanThreads",
    category: "Fashion",
    price: 499,
    mrp: 1299,
    rating: 4.0,
    reviews: 28810,
    images: [unsplash("photo-1521572163474-6864f9cf17ab"), unsplash("photo-1583743814966-8936f5b7be1a"), unsplash("photo-1618354691373-d851c5c3a990")],
    description:
      "A wardrobe essential. These 100% combed cotton tees are breathable, pre-shrunk and ultra-soft, with a classic crew neck and a comfortable regular fit.",
    highlights: ["100% combed cotton", "Pre-shrunk & anti-pill", "Regular fit", "Machine washable"],
    specs: {
      "Material": "100% combed cotton",
      "Fit": "Regular / Standard",
      "Sizes": "S, M, L, XL, XXL",
      "Fabric GSM": "180 GSM",
      "Care": "Machine wash cold",
    },
    stock: 300,
    inStock: true,
    tag: "bestseller",
  },
  {
    id: "fa2",
    name: "Slim-Fit Stretch Denim Jeans",
    brand: "DenimLab",
    category: "Fashion",
    price: 1299,
    mrp: 2999,
    rating: 4.2,
    reviews: 12440,
    images: [unsplash("photo-1542272604-787c3835535d"), unsplash("photo-1541099649105-f69ad21f3246"), unsplash("photo-1584370848010-d7fe6bc767ec")],
    description:
      "Premium stretch denim that moves with you. These slim-fit jeans feature a modern fade, reinforced stitching and a comfortable mid-rise cut.",
    highlights: ["Premium stretch denim", "Slim-fit taper", "Reinforced seams", "Sits at waist"],
    specs: {
      "Material": "92% cotton, 8% elastane",
      "Fit": "Slim, mid-rise",
      "Sizes": "28 to 38",
      "Wash": "Medium stone wash",
      "Care": "Machine wash warm",
    },
    stock: 180,
    inStock: true,
    tag: null,
  },
  {
    id: "fa3",
    name: "Street Essentials Fleece Hoodie",
    brand: "UrbanThreads",
    category: "Fashion",
    price: 999,
    mrp: 2499,
    rating: 4.3,
    reviews: 8760,
    images: [unsplash("photo-1551028719-00167b16eac5"), unsplash("photo-1578681994506-b8f463449011"), unsplash("photo-1620799140408-edc6dcb6d633")],
    description:
      "Stay cozy in style. This brushed-fleece hoodie has a soft interior, a roomy kangaroo pocket and a drawstring hood — your go-to layer for chilly days.",
    highlights: ["Brushed fleece interior", "Kangaroo pocket", "Ribbed cuffs & hem", "Drawstring hood"],
    specs: {
      "Material": "80% cotton, 20% polyester",
      "Fit": "Relaxed unisex",
      "Sizes": "S to XXL",
      "Care": "Machine wash cold",
    },
    stock: 96,
    inStock: true,
    tag: "deal",
  },
  {
    id: "fa4",
    name: "Urban Genuine Leather Jacket",
    brand: "LeatherCraft",
    category: "Fashion",
    price: 2999,
    mrp: 5999,
    rating: 4.5,
    reviews: 2360,
    images: [unsplash("photo-1544022613-e87ca75a784a"), unsplash("photo-1551028719-00167b16eac5"), unsplash("photo-1520975954732-35dd22299614")],
    description:
      "An instant classic. This genuine-leather biker jacket features an asymmetric zip, quilted shoulders and a tailored silhouette — built to last and made to impress.",
    highlights: ["Genuine leather", "Asymmetric front zip", "Quilted shoulder panels", "YKK zippers"],
    specs: {
      "Material": "Genuine cow leather",
      "Lining": "Polyester mesh",
      "Fit": "Tailored / European",
      "Sizes": "M to XXL",
      "Care": "Dry clean only",
    },
    stock: 22,
    inStock: true,
    tag: null,
  },

  {
    id: "fo1",
    name: "RunFaster Pro Running Shoes",
    brand: "StrideX",
    category: "Footwear",
    price: 2499,
    mrp: 4999,
    rating: 4.4,
    reviews: 9100,
    images: [unsplash("photo-1542291026-7eec264c27ff"), unsplash("photo-1552346154-21d32810aba3"), unsplash("photo-1560769629-975ec94e6a86")],
    description:
      "Engineered for speed. RunFaster Pro features a responsive foam midsole, breathable mesh upper and a grippy outsole that keeps you stable on every run.",
    highlights: ["Responsive foam midsole", "Breathable mesh", "Anti-slip outsole", "Lightweight design"],
    specs: {
      "Upper": "Engineered mesh",
      "Sole": "Rubber with high-traction tread",
      "Cushioning": "EVA foam midsole",
      "Sizes": "UK 6 to 11",
      "Use": "Road running",
    },
    stock: 150,
    inStock: true,
    tag: "bestseller",
  },
  {
    id: "fo2",
    name: "UrbanFlex Casual Sneakers",
    brand: "StreetSole",
    category: "Footwear",
    price: 1799,
    mrp: 3499,
    rating: 4.0,
    reviews: 13200,
    images: [unsplash("photo-1595950653106-6c9ebd614d3a"), unsplash("photo-1600185365926-3a2ce3cdb9eb"), unsplash("photo-1560343090-f0409e92791a")],
    description:
      "Everyday sneakers with a clean, minimalist look. Cushioned insoles and a flexible rubber sole make them as comfortable as they are cool.",
    highlights: ["Cushioned insole", "Flexible rubber sole", "Breathable canvas", "Classic low-top"],
    specs: {
      "Upper": "Premium canvas",
      "Sole": "Vulcanised rubber",
      "Insole": "Memory-foam cushion",
      "Sizes": "UK 6 to 12",
    },
    stock: 210,
    inStock: true,
    tag: null,
  },
  {
    id: "fo3",
    name: "AeroAir Mesh Knit Sneakers",
    brand: "StrideX",
    category: "Footwear",
    price: 3299,
    mrp: 6999,
    rating: 4.5,
    reviews: 4780,
    images: [unsplash("photo-1560769629-975ec94e6a86"), unsplash("photo-1542291026-7eec264c27ff"), unsplash("photo-1608231387042-66d1773070a5")],
    description:
      "Featherlight knit-upper sneakers with a sock-like fit and cloud-soft cushioning. Ideal for all-day wear and weekend escapes.",
    highlights: ["Sock-fit knit upper", "Cloudfoam cushioning", "Ultra lightweight", "Breathable"],
    specs: {
      "Upper": "AeroKnit mesh",
      "Sole": "Cloudfoam + rubber",
      "Weight": "238g per shoe",
      "Sizes": "UK 6 to 11",
    },
    stock: 84,
    inStock: true,
    tag: "deal",
  },
  {
    id: "fo4",
    name: "CloudStep Sport Sandals",
    brand: "TrailBlaze",
    category: "Footwear",
    price: 899,
    mrp: 1999,
    rating: 3.9,
    reviews: 6650,
    images: [unsplash("photo-1603487742131-4160ec999306"), unsplash("photo-1520639888713-7851133b1ed0"), unsplash("photo-1549298916-b41d501d3772")],
    description:
      "On-the-go comfort with quick-dry straps and a contoured footbed. Great for casual outings, beach days and light trails.",
    highlights: ["Quick-dry straps", "Contoured footbed", "Lightweight EVA sole"],
    specs: {
      "Straps": "Nylon quick-dry",
      "Footbed": "Contoured EVA",
      "Sole": "Durable rubber",
      "Sizes": "UK 6 to 10",
    },
    stock: 140,
    inStock: true,
    tag: null,
  },
  {
    id: "ho1",
    name: "Luxe Velvet 3-Seater Sofa",
    brand: "HomeCraft",
    category: "Home",
    price: 29999,
    mrp: 44999,
    rating: 4.5,
    reviews: 890,
    images: [unsplash("photo-1555041469-a586c61ea9bc"), unsplash("photo-1493663284031-b7e3aefcae8e"), unsplash("photo-1567016432779-094069958ea5")],
    description:
      "Anchor your living room with this plush velvet sofa. Deep seating, kiln-dried hardwood frame and a chic channel-tufted back for a premium feel.",
    highlights: ["Premium velvet upholstery", "Kiln-dried hardwood frame", "High-density foam cushions", "Solid wood legs"],
    specs: {
      "Material": "Velvet + hardwood frame",
      "Cushion": "High-density foam",
      "Seating": "3-seater (2.1m width)",
      "Legs": "Solid sheesham wood",
      "Assembly": "Required (free tool kit)",
    },
    stock: 5,
    inStock: true,
    tag: "new",
  },
  {
    id: "ho2",
    name: "Nordic Study Desk with Drawer",
    brand: "HomeCraft",
    category: "Home",
    price: 6499,
    mrp: 9999,
    rating: 4.2,
    reviews: 1430,
    images: [unsplash("photo-1518455027359-f3f8164ba6bd"), unsplash("photo-1524758631624-e2822e304c36"), unsplash("photo-1533090481720-856c6e3c1fdc")],
    description:
      "A clean, minimalist desk for work and study. Smooth engineered-wood top, a glide drawer and a sturdy metal leg frame.",
    highlights: ["Scratch-resistant top", "Soft-close drawer", "Steel frame", "Cable management slot"],
    specs: {
      "Top": "Engineered wood, 25mm",
      "Frame": "Powder-coated steel",
      "Dimensions": "110 x 60 x 75cm",
      "Drawer": "1 glide drawer",
      "Assembly": "45 min, tools included",
    },
    stock: 18,
    inStock: true,
    tag: null,
  },
  {
    id: "ho3",
    name: "Modern LED Floor Lamp (Dimmable)",
    brand: "LumiHome",
    category: "Home",
    price: 1499,
    mrp: 2999,
    rating: 4.0,
    reviews: 3210,
    images: [unsplash("photo-1507473885765-e6ed057f782c"), unsplash("photo-1595428774223-ef52624120d2"), unsplash("photo-1540932239986-30128078f3c5")],
    description:
      "Set the mood with touch control. This sleek LED floor lamp offers three colour temperatures and stepless dimming via a simple touch panel.",
    highlights: ["Touch dimming", "3 colour modes", "Long-life LED (25k hrs)", "Sleek metal build"],
    specs: {
      "Type": "LED floor lamp",
      "Control": "Touch panel",
      "Modes": "Warm / Neutral / Cool",
      "Power": "18W (equivalent 120W)",
      "Height": "1.5m",
    },
    stock: 75,
    inStock: true,
    tag: "deal",
  },
  {
    id: "ho4",
    name: "Cloud Comfort Queen Bed",
    brand: "DreamNest",
    category: "Home",
    price: 19999,
    mrp: 32999,
    rating: 4.4,
    reviews: 640,
    images: [unsplash("photo-1505693416388-ac5ce068fe85"), unsplash("photo-1522771739844-6a9f6d5f14af"), unsplash("photo-1540518614846-7eded433c457")],
    description:
      "Sleep like royalty. The Cloud Comfort queen bed features a padded upholstered headboard, a sturdy slatted base and a beautiful neutral linen finish.",
    highlights: ["Padded linen headboard", "Solid slatted base", "Anti-noise design", "Weight capacity 350kg"],
    specs: {
      "Size": "Queen (60\" x 78\")",
      "Headboard": "Padded linen upholstery",
      "Base": "Solid wood slats",
      "Finish": "Misty beige",
      "Assembly": "Professional service included",
    },
    stock: 7,
    inStock: true,
    tag: null,
  },

  {
    id: "ac1",
    name: "Urban Commuter Laptop Backpack",
    brand: "PackSafe",
    category: "Accessories",
    price: 1499,
    mrp: 2999,
    rating: 4.3,
    reviews: 6780,
    images: [unsplash("photo-1553062407-98eeb64c6a62"), unsplash("photo-1584917865442-de89df76afd3"), unsplash("photo-1556892742-06b60b3e98c0")],
    description:
      "Carry a 15.6-inch laptop plus your daily essentials in this water-resistant, padded backpack with an ergonomic back panel and USB port.",
    highlights: ["Fits 15.6\" laptop", "Water-resistant fabric", "USB charging port", "Anti-theft rear pocket"],
    specs: {
      "Capacity": "25L",
      "Laptop Slot": "Up to 15.6\"",
      "Material": "Water-resistant polyester",
      "Compartments": "3 + anti-theft pocket",
    },
    stock: 130,
    inStock: true,
    tag: "bestseller",
  },
  {
    id: "ac2",
    name: "Classic Bifold Leather Wallet",
    brand: "LeatherCraft",
    category: "Accessories",
    price: 799,
    mrp: 1999,
    rating: 4.2,
    reviews: 9030,
    images: [unsplash("photo-1627123424574-724758594e93"), unsplash("photo-1548036328-c9fa89d128fa"), unsplash("photo-1559563458-527698bf5295")],
    description:
      "Slim, smart and built to last. This genuine-leather bifold holds up to 8 cards and includes a transparent ID slot and note divider.",
    highlights: ["Genuine leather", "8 card slots", "RFID protection", "Slim profile"],
    specs: {
      "Material": "Genuine leather",
      "Capacity": "8 cards + notes + ID",
      "Features": "RFID blocking",
      "Dimensions": "11 x 9cm",
    },
    stock: 240,
    inStock: true,
    tag: null,
  },
  {
    id: "ac3",
    name: "Polar UV400 Sun Shades",
    brand: "Solaris",
    category: "Accessories",
    price: 1299,
    mrp: 2599,
    rating: 4.0,
    reviews: 5170,
    images: [unsplash("photo-1572635196237-14b3f281503f"), unsplash("photo-1511499767150-a48a237f0083"), unsplash("photo-1508296695146-257a814070b4")],
    description:
      "Sharp looks with serious protection. Polarised lenses block 99% of UV rays and cut glare — perfect for driving and sunny days.",
    highlights: ["Polarised lenses", "UV400 protection", "Lightweight TR90 frame", "Case & cloth included"],
    specs: {
      "Lens": "Polarised, UV400",
      "Frame": "TR90 nylon",
      "Protection": "Blocks 99% UV",
      "Includes": "Case + microfiber cloth",
    },
    stock: 160,
    inStock: true,
    tag: null,
  },
  {
    id: "ac4",
    name: "Chrono Steel Watch (Minimal)",
    brand: "Tempus",
    category: "Accessories",
    price: 3999,
    mrp: 7999,
    rating: 4.5,
    reviews: 3420,
    images: [unsplash("photo-1524592094714-0f0654e20314"), unsplash("photo-1524805444758-089113d48a6d"), unsplash("photo-1533139502658-0198f920d8e8")],
    description:
      "A timeless stainless-steel timepiece with a minimalist dial, sapphire-coated glass and Japanese quartz movement. Water resistant to 50m.",
    highlights: ["316L stainless steel", "Sapphire-coated glass", "Japanese quartz", "50m water resistant"],
    specs: {
      "Movement": "Japanese quartz",
      "Case": "316L stainless steel, 40mm",
      "Glass": "Sapphire-coated mineral",
      "Water Resistance": "50m",
      "Strap": "Steel mesh, quick-release",
    },
    stock: 48,
    inStock: true,
    tag: "new",
  },
];

let _cached = null;
let _source = "mock";

const formatPrice = (n) => "₹" + Number(n).toLocaleString("en-IN");

const discountOf = (p) => Math.round(((p.mrp - p.price) / p.mrp) * 100);

function ratingStars(rating, size = 14) {
  const full = Math.round(rating);
  let html = "";
  for (let i = 1; i <= 5; i++) {
    html += i <= full
      ? `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="#FFB300"><path d="M12 17.3l-6.2 3.7 1.6-7L2 9.2l7.2-.6L12 2l2.8 6.6 7.2.6-5.4 4.8 1.6 7z"/></svg>`
      : `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="#d1d5db"><path d="M12 17.3l-6.2 3.7 1.6-7L2 9.2l7.2-.6L12 2l2.8 6.6 7.2.6-5.4 4.8 1.6 7z"/></svg>`;
  }
  return html;
}

function normalize(p) {
  if (!p) return null;
  const pid = String(p.id || p._id || p._doc?._id || "").trim();
  const price = Number(p.price) || 0;
  const mrp = Number(p.mrp) || Math.round(price * 1.35);
  const images = Array.isArray(p.images) && p.images.length > 0
    ? p.images
    : [p.image || unsplash("photo-1505740420928-5e560c06d30e")];

  return {
    ...p,
    id: pid,
    _id: pid,
    name: p.name || "Product",
    brand: p.brand || "ShopVerse Basics",
    category: p.category || "Others",
    price,
    mrp,
    rating: Number(p.rating) || 4.0,
    reviews: Number(p.reviews) || 120,
    image: images[0],
    images,
    tag: p.tag || null,
    inStock: p.inStock !== false,
  };
}

function fetchWithTimeout(url, ms = 2500) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  return fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(t));
}

async function getProducts() {
  if (_cached && _cached.length > 0) return _cached;
  try {
    const res = await fetchWithTimeout(`${API_BASE}/products`, 2500);
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      _cached = data.map(normalize);
      _source = "api";
      return _cached;
    }
  } catch (e) { }
  _cached = MOCK_PRODUCTS.map(normalize);
  _source = "mock";
  return _cached;
}

function findProduct(id) {
  if (!id) return null;
  const sid = String(id).trim();
  const searchIn = (list) => {
    if (!Array.isArray(list)) return null;
    return list.find((p) =>
      String(p.id) === sid ||
      String(p._id) === sid ||
      (p.name && p.name.toLowerCase() === sid.toLowerCase())
    );
  };
  const found = searchIn(_cached) || searchIn(MOCK_PRODUCTS);
  return found ? normalize(found) : null;
}

async function getProduct(id) {
  await getProducts();
  const local = findProduct(id);
  if (local) return local;
  try {
    const res = await fetchWithTimeout(`${API_BASE}/products/${id}`, 2000);
    const data = await res.json();
    if (data && (data._id || data.id)) return normalize(data);
  } catch (e) { }
  return null;
}

async function getRelated(product, limit = 6) {
  const all = await getProducts();
  const same = all.filter((p) => p.category === product.category && String(p.id) !== String(product.id));
  const others = all.filter((p) => p.category !== product.category && String(p.id) !== String(product.id));
  return [...same, ...others].slice(0, limit);
}

function trackRecentlyViewed(product) {
  const key = "shopverse_recent";
  let list = [];
  try { list = JSON.parse(localStorage.getItem(key)) || []; } catch (e) { list = []; }
  list = list.filter((x) => String(x) !== String(product.id));
  list.unshift(product.id);
  localStorage.setItem(key, JSON.stringify(list.slice(0, 8)));
}

function getRecentlyViewed(limit = 8) {
  let list = [];
  try { list = JSON.parse(localStorage.getItem("shopverse_recent")) || []; } catch (e) { list = []; }
  return list.slice(0, limit).map(findProduct).filter(Boolean);
}

window.App = window.App || {};
Object.assign(window.App, {
  API_BASE,
  CATEGORIES,
  MOCK_PRODUCTS,
  getProducts,
  getProduct,
  getRelated,
  findProduct,
  getRecentlyViewed,
  trackRecentlyViewed,
  formatPrice,
  discountOf,
  ratingStars,
  unsplash,
  isMock: () => _source === "mock",
});
