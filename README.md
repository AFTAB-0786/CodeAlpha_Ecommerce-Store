# CodeAlpha Ecommerce Store

A full-stack e-commerce web application developed as an internship project for **CodeAlpha**. It features user authentication, catalog browsing, wishlist management, cart with coupon discounts, multi-step checkout, and order history tracking and order cancellation. Built using **Node.js**, **Express.js**, **MongoDB/Mongoose**, **JWT**, **bcryptjs**, and **Vanilla HTML/CSS/JavaScript**.

---

## 📁 Project Structure

```text
ecommerce-project/
├── .env.example                     # Root environment variables template
├── .gitignore                       # Git ignore rules for node_modules, .env, and logs
├── package.json                     # Root project configuration & npm startup scripts
├── README.md                        # Project documentation and setup guide
├── backend/
│   ├── .env.example                 # Backend environment variables template
│   ├── package.json                 # Backend dependencies & npm scripts
│   ├── package-lock.json            # Backend dependency lockfile
│   ├── server.js                    # Express app entry point, static server & API mounts
│   ├── seedProducts.js              # Initial product catalog dataset
│   ├── restore-products.js          # Product catalog health check and restoration helper
│   ├── config/
│   │   └── db.js                    # MongoDB connection helper using Mongoose
│   ├── controllers/
│   │   ├── orderController.js       # Order operations controller module
│   │   ├── productController.js     # Product operations controller module
│   │   └── userController.js        # User registration and authentication controller
│   ├── middleware/
│   │   └── authMiddleware.js        # JWT verification middleware for protected routes
│   ├── models/
│   │   ├── Order.js                 # Mongoose Order schema & model
│   │   ├── Product.js               # Mongoose Product schema & model
│   │   └── User.js                  # Mongoose User schema & model
│   └── routes/
│       ├── orderRoutes.js           # Order API routes (POST, GET, DELETE)
│       ├── productRoutes.js         # Product API routes (GET, POST)
│       └── userRoutes.js            # User API routes (register, login, profile)
└── frontend/
    ├── index.html                   # Main landing page & catalog display
    ├── style.css                    # Global design tokens and UI styles
    ├── TODO.md                      # Feature roadmap and developer notes
    ├── js/
    │   ├── auth.js                  # Client authentication helpers & session state
    │   ├── cart.js                  # Cart state store, local storage & coupon definitions
    │   ├── cart-page.js             # Cart page rendering, quantity stepper & coupon logic
    │   ├── checkout.js              # Multi-step checkout flow & order confirmation
    │   ├── components.js            # Shared UI components (header, footer, drawer, wishlist, toast)
    │   ├── data.js                  # Product normalizer, API fetcher & fallback mock data
    │   ├── liked.js                 # Wishlist / Liked products page renderer & actions
    │   ├── login.js                 # User login form handling & JWT token storage
    │   ├── main.js                  # Homepage catalog renderer, filters & category chips
    │   ├── orders.js                # Orders page renderer, cancellation & invoice printing
    │   ├── product.js               # Product details page with image gallery & reviews
    │   └── register.js              # User registration form validation & submission
    └── pages/
        ├── cart.html                # Shopping cart page
        ├── checkout.html            # 3-step checkout page
        ├── liked.html               # Wishlist / Liked products page
        ├── login.html               # User login page
        ├── orders.html              # Customer order history and management page
        ├── product.html             # Single product details and reviews page
        └── register.html            # User registration page
```

---

## 🗄️ Database Schemas

| Model | Field | Type | Details |
| :--- | :--- | :--- | :--- |
| **User** | `name` | `String` | Required |
| | `email` | `String` | Required, Unique |
| | `password` | `String` | Required (Hashed with `bcryptjs`) |
| | `createdAt` / `updatedAt` | `Date` | Automatic timestamps (`timestamps: true`) |
| **Product** | `name` | `String` | Optional, Product title |
| | `price` / `mrp` | `Number` | Optional, Price & MRP in INR (₹) |
| | `description` | `String` | Optional, Detailed description |
| | `image` | `String` | Optional, Primary thumbnail URL |
| | `images` | `[String]` | Optional, Array of gallery image URLs |
| | `brand` / `category` | `String` | Optional, Brand name & Category classification |
| | `rating` / `reviews` | `Number` | Optional, Rating score & Review count |
| | `tag` / `inStock` / `stock` | `String` / `Boolean` / `Number` | Optional, Promo tag, availability flag & stock count |
| | `createdAt` / `updatedAt` | `Date` | Automatic timestamps (`timestamps: true`) |
| **Order** | `orderId` | `String` | Optional, Formatted identifier (`SV...`) |
| | `userId` | `String` | Optional, Customer email or ID |
| | `items` | `[Object]` | Array of items (`id`, `name`, `price`, `mrp`, `qty`, `image`) |
| | `shippingAddress` | `Object` | Address object (`name`, `mobile`, `address`, `city`, `state`, `pincode`, `type`) |
| | `paymentMethod` | `String` | Default: `"upi"` (`upi`, `card`, `cod`) |
| | `paymentStatus` | `String` | Default: `"completed"` |
| | `subtotal` / `discount` / `deliveryFee` / `totalAmount` | `Number` | Optional, Price breakdown (discount default: `0`, deliveryFee default: `0`) |
| | `status` | `String` | Default: `"Confirmed"` |
| | `createdAt` / `updatedAt` | `Date` | Automatic timestamps (`timestamps: true`) |

---

## 🔌 API Endpoints Summary

### Authentication & Users
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/users/register` | Register a new user | Public |
| `POST` | `/api/users/login` | Authenticate user credentials and return JWT token | Public |
| `GET` | `/api/users/profile` | Retrieve authenticated user profile | Private (`Bearer <token>`) |
| `GET` | `/api/protected` | Test endpoint to verify JWT token authorization | Private (`Bearer <token>`) |

### Products
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Retrieve all products in catalog | Public |
| `GET` | `/api/products/:id` | Retrieve a single product by ID | Public |
| `POST` | `/api/products` | Add a new product to catalog | Public |

### Orders
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/orders` | Retrieve orders (supports `?userId=` query filter) | Public |
| `POST` | `/api/orders` | Create and store a confirmed order | Public |
| `DELETE` | `/api/orders/:id` | Permanently delete / cancel an order by ID or `_id` | Public |

---

## ⚙️ Setup and Installation

### Prerequisites
- **Node.js** (v16+) & **npm**
- **MongoDB** (MongoDB Atlas connection string or local instance)

### Installation & Run

```bash
# 1. Clone repository
git clone https://github.com/AFTAB-0786/CodeAlpha_Ecommerce-Store.git
cd CodeAlpha_Ecommerce-Store

# 2. Install backend dependencies
cd backend && npm install && cd ..

# 3. Configure environment variables (create backend/.env using backend/.env.example)
# PORT=5000
# MONGO_URI=your_mongodb_connection_string
# JWT_SECRET=your_jwt_secret

# 4. Start the application
npm start
```

### Access Application
Open your web browser and navigate to:
```text
http://localhost:5000
```
*(Unauthenticated visitors are automatically routed to the Login page at `/pages/login.html`)*
