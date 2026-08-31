(function () {
  const {
    getProduct, getRelated, formatPrice, discountOf, ratingStars,
    trackRecentlyViewed,
  } = window.App;
  const { toast } = window.ShopUI;

  const id = new URLSearchParams(location.search).get("id");
  let product = null;

  function mockReviews(p) {
    const names = ["Rahul S.", "Priya M.", "Arjun K.", "Sneha R.", "Vikram T.", "Ananya P.", "Karan J.", "Meera D."];
    const titles = ["Excellent value for money", "Very satisfied with the purchase", "Good quality, fast delivery", "Just as described", "Worth every rupee", "Great product, would recommend"];
    const texts = [
      "The product quality exceeded my expectations. Packing was neat and delivery was on time. Highly recommend!",
      "Works perfectly and looks premium. The packaging was great and it arrived within 2 days.",
      "Solid build, great performance. Definitely worth the price for daily use.",
      "I compared several options before buying and this is the best pick in its range. Very happy.",
      "Customer service was helpful and the product is exactly as shown in the pictures.",
      "Using it for a few weeks now and it still feels brand new. Great purchase!",
    ];
    const count = 3 + (Math.abs(hash(p.id)) % 3);
    const reviews = [];
    for (let i = 0; i < count; i++) {
      const r = Math.max(3, Math.min(5, Math.round(p.rating + (i % 2 ? 0.3 : -0.2))));
      reviews.push({
        name: names[(hash(p.id) + i) % names.length],
        rating: r,
        title: titles[(hash(p.id) + i) % titles.length],
        text: texts[(hash(p.id) + i) % texts.length],
        date: dateAgo(i * 7 + 2),
        verified: i % 3 !== 0,
      });
    }
    return reviews;
  }
  function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function dateAgo(days) {
    const d = new Date(Date.now() - days * 86400000);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }

  function renderProduct(p) {
    const off = discountOf(p);
    const reviews = mockReviews(p);

    document.body.dataset.product = p.name;

    document.getElementById("pd-wrap").innerHTML = `
      <div class="pd-gallery">
        <div class="pd-thumbs" id="pd-thumbs">
          ${p.images.map((img, i) => `<img class="pd-thumb ${i === 0 ? "active" : ""}" data-i="${i}" src="${img}" alt="View ${i + 1}">`).join("")}
        </div>
        <div class="pd-main" id="pd-main">
          <img id="pd-main-img" src="${p.images[0]}" alt="${p.name}">
        </div>
      </div>

      <div class="pd-info">
        <h1 class="pd-name">${p.name}</h1>
        <div class="pd-brand">Sold by <b>${p.brand}</b> | 4.5★ (1.2k ratings)</div>

        <div class="pd-rating-row">
          <span class="pd-rating-chip">${p.rating} ★</span>
          <span class="stars">${ratingStars(p.rating, 16)}</span>
          <span class="pd-reviews">${p.reviews.toLocaleString("en-IN")} ratings & ${(p.reviews / 4).toFixed(0)} reviews</span>
        </div>

        <div class="pd-price-block">
          <div class="pd-price-row">
            <span class="pd-price">${formatPrice(p.price)}</span>
            <span class="pd-mrp">${formatPrice(p.mrp)}</span>
            <span class="pd-off">${off}% off</span>
          </div>
          <div class="pd-tax">Inclusive of all taxes</div>
        </div>

        <div class="pd-highlights">
          <h4>Highlights</h4>
          <ul>
            ${(p.highlights || ["Premium quality build", "Genuine product with warranty", "Fast & free delivery", "Easy returns"]).map((h) => `<li>${h}</li>`).join("")}
          </ul>
        </div>

        <div class="pd-qty">
          <span>Quantity</span>
          <div class="qty-stepper">
            <button class="qty-btn" id="pd-q-dec">−</button>
            <span class="qty-val" id="pd-qty-val">1</span>
            <button class="qty-btn" id="pd-q-inc">+</button>
          </div>
        </div>

        <div class="pd-actions" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <button class="btn btn-primary" id="pd-add" style="flex:1;">🛒 Add to Cart</button>
          <button class="btn btn-buy" id="pd-buy" style="flex:1;">⚡ Buy Now</button>
          <button class="btn btn-ghost" id="pd-wish" title="Save to Wishlist" style="padding:10px 14px;font-size:18px;">♡</button>
        </div>

        <div class="pd-pincode">
          <input type="text" id="pd-pin" placeholder="Enter delivery pincode" maxlength="6" inputmode="numeric">
          <button id="pd-check-pin">Check</button>
        </div>
        <div class="pd-delivery" id="pd-delivery"></div>
      </div>
    `;

    const mainImg = document.getElementById("pd-main-img");

    document.querySelectorAll(".pd-thumb").forEach((t) => {
      t.addEventListener("click", () => {
        document.querySelectorAll(".pd-thumb").forEach((x) => x.classList.remove("active"));
        t.classList.add("active");
        mainImg.src = p.images[+t.dataset.i];
      });
    });

    let qty = 1;
    const qtyVal = document.getElementById("pd-qty-val");
    document.getElementById("pd-q-inc").onclick = () => { qty = Math.min(10, qty + 1); qtyVal.textContent = qty; };
    document.getElementById("pd-q-dec").onclick = () => { qty = Math.max(1, qty - 1); qtyVal.textContent = qty; };

    const wishBtn = document.getElementById("pd-wish");
    if (wishBtn) {
      const isWished = window.App.Favorites.isFav(p.id);
      wishBtn.textContent = isWished ? "♥" : "♡";
      if (isWished) wishBtn.style.color = "#ef4444";
      wishBtn.onclick = () => {
        const added = window.App.Favorites.toggleFav(p.id);
        wishBtn.textContent = added ? "♥" : "♡";
        wishBtn.style.color = added ? "#ef4444" : "";
        toast(added ? "Added to wishlist ❤️" : "Removed from wishlist", added ? "success" : "info");
      };
    }

    document.getElementById("pd-add").onclick = () => {
      window.App.Cart.add(p.id, qty);
      toast(`Added ${qty} item(s) to cart`);
      window.ShopUI.openCart();
    };
    document.getElementById("pd-buy").onclick = () => {
      window.App.Cart.add(p.id, qty);
      window.location.href = "checkout.html";
    };

    document.getElementById("pd-check-pin").onclick = () => {
      const pin = document.getElementById("pd-pin").value.trim();
      const msg = document.getElementById("pd-delivery");
      if (/^\d{6}$/.test(pin)) {
        const days = 2 + (pin % 3);
        msg.classList.add("show");
        msg.textContent = `✓ Delivery by ${dateAgo(-days)} | Free delivery above ₹499`;
      } else {
        msg.classList.add("show");
        msg.textContent = "✗ Please enter a valid 6-digit pincode";
        msg.style.color = "#e53935";
      }
    };

    renderTabs(p, reviews);
    renderSimilar(p);
  }

  function renderTabs(p, reviews) {
    const specs = p.specs || {};
    const specRows = Object.entries(specs).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("");

    const dist = [70, 18, 7, 3, 2];
    const bars = dist.map((pct, i) => `
      <div class="rs-row">
        <span>${5 - i}★</span>
        <div class="bar"><i style="width:${pct}%"></i></div>
        <span class="pct">${pct}%</span>
      </div>
    `).join("");

    const reviewCards = reviews.map((r) => `
      <div class="review-card">
        <div class="rev-head">
          <div class="rev-avatar">${r.name[0]}</div>
          <div>
            <div class="rev-name">${r.name} ${r.verified ? '<span class="rev-verified">✓ Verified Purchase</span>' : ""}</div>
            <div class="stars">${ratingStars(r.rating, 13)}</div>
          </div>
        </div>
        <div class="rev-title">${r.title}</div>
        <div class="rev-text">${r.text}</div>
        <div class="rev-date">₹${p.price.toLocaleString("en-IN")} · ${r.date}</div>
      </div>
    `).join("");

    document.getElementById("pd-tabs").innerHTML = `
      <div class="pd-tabs">
        <div class="tabs-head">
          <button class="tab-btn active" data-tab="desc">Description</button>
          <button class="tab-btn" data-tab="specs">Specifications</button>
          <button class="tab-btn" data-tab="reviews">Ratings & Reviews (${reviews.length})</button>
        </div>

        <div class="tab-panel active" id="tab-desc">
          <p class="desc-text">${p.description || "A premium product from " + p.brand + " crafted with attention to quality and detail. Enjoy a seamless experience backed by our easy return policy and dedicated support."}<br><br>${p.description ? "This item ships in brand-new factory packaging with a protective cover. Genuine product with manufacturer warranty." : ""}</p>
        </div>

        <div class="tab-panel" id="tab-specs">
          <table class="spec-table">
            ${specRows || "<tr><td>General</td><td>Premium quality product</td></tr>"}
          </table>
        </div>

        <div class="tab-panel" id="tab-reviews">
          <div class="review-summary">
            <div class="rs-big">
              <div class="num">${p.rating}</div>
              <div class="stars">${ratingStars(p.rating, 18)}</div>
              <div class="from">${p.reviews.toLocaleString("en-IN")} ratings</div>
            </div>
            <div class="rs-bars">${bars}</div>
          </div>
          <div>${reviewCards}</div>
        </div>
      </div>
    `;

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
      });
    });
  }

  async function renderSimilar(p) {
    const related = await getRelated(p);
    const box = document.getElementById("similar");
    if (!related.length) return;
    box.innerHTML = `
      <div class="similar-strip">
        <div class="strip">
          <h3 class="strip-title">✨ You may also like</h3>
          <div class="product-grid">
            ${related.map((r) => cardHTML(r)).join("")}
          </div>
        </div>
      </div>
    `;
    bindSimilarActions(box);
  }

  function cardHTML(p) {
    const off = discountOf(p);
    return `
      <article class="product-card">
        <div class="pc-media">
          <a href="../pages/product.html?id=${p.id}"><img src="${p.images[0]}" alt="${p.name}" loading="lazy"></a>
        </div>
        <div class="pc-body">
          <div class="pc-brand">${p.brand}</div>
          <a class="pc-name" href="../pages/product.html?id=${p.id}">${p.name}</a>
          <div class="pc-rating">
            <span class="rating-chip">${p.rating}</span>
            <span class="stars">${ratingStars(p.rating)}</span>
          </div>
          <div class="pc-price-row">
            <span class="pc-price">${formatPrice(p.price)}</span>
            <span class="pc-mrp">${formatPrice(p.mrp)}</span>
            <span class="pc-off">${off}% off</span>
          </div>
          <div class="pc-actions">
            <button class="btn btn-primary" data-add="${p.id}">Add to Cart</button>
          </div>
        </div>
      </article>
    `;
  }
  function bindSimilarActions(scope) {
    scope.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = window.App.Cart.add(btn.dataset.add);
        if (p) { toast("Added to cart"); window.ShopUI.openCart(); }
      });
    });
  }

  async function init() {
    if (!id) {
      document.getElementById("pd-wrap").innerHTML = `<div class="pd-wrap"><h2>Product not found</h2><a class="btn btn-primary" href="../index.html">Back to Home</a></div>`;
      return;
    }
    product = await getProduct(id);
    if (!product) {
      document.getElementById("pd-wrap").innerHTML = `<div class="pd-wrap"><h2>Product not found</h2><a class="btn btn-primary" href="../index.html">Back to Home</a></div>`;
      return;
    }
    document.title = product.name + " — ShopVerse";
    trackRecentlyViewed(product);
    renderProduct(product);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
