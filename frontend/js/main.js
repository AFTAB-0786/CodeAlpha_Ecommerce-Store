(function () {
  const {
    CATEGORIES, getProducts, formatPrice, discountOf, ratingStars,
    findProduct, getRecentlyViewed,
  } = window.App;
  const { toast, openCart } = window.ShopUI;

  const SLIDES = [
    {
      badge: "LIMITED TIME",
      title: "Mega Electronics Sale",
      sub: "Up to 60% off on smartphones, laptops & more",
      cta: "Shop Electronics",
      bg: window.App.unsplash("photo-1519389950473-47ba0277781c", 1600, 600),
      link: "?cat=Electronics",
    },
    {
      badge: "NEW ARRIVALS",
      title: "Fashion That Speaks",
      sub: "Trending styles from top brands. Up to 50% off",
      cta: "Explore Fashion",
      bg: window.App.unsplash("photo-1483985988355-763728e1935b", 1600, 600),
      link: "?cat=Fashion",
    },
    {
      badge: "HOME EDIT",
      title: "Transform Your Home",
      sub: "Furniture, decor & more at unbeatable prices",
      cta: "Shop Home",
      bg: window.App.unsplash("photo-1556228453-efd6c1ff04f6", 1600, 600),
      link: "?cat=Home",
    },
    {
      badge: "STEP IN STYLE",
      title: "Footwear & Accessories",
      sub: "Sneakers, watches & bags. Up to 40% off",
      cta: "Shop Footwear",
      bg: window.App.unsplash("photo-1542291026-7eec264c27ff", 1600, 600),
      link: "?cat=Footwear",
    },
  ];

  let slideIndex = 0;
  let slideTimer = null;

  function renderHero() {
    const wrap = document.getElementById("hero-slides");
    const dots = document.getElementById("hero-dots");
    wrap.innerHTML = SLIDES.map((s, i) => `
      <div class="hero-slide ${i === 0 ? "active" : ""}" style="background-image:url('${s.bg}')">
        <div class="hero-content">
          <span class="hero-badge">${s.badge}</span>
          <h1>${s.title}</h1>
          <p>${s.sub}</p>
          <a class="hero-cta" href="${s.link}">${s.cta} →</a>
        </div>
      </div>
    `).join("");
    dots.innerHTML = SLIDES.map((_, i) =>
      `<button class="hero-dot ${i === 0 ? "active" : ""}" data-i="${i}" aria-label="Slide ${i + 1}"></button>`
    ).join("");

    document.getElementById("hero-prev").addEventListener("click", () => { goSlide(slideIndex - 1); restart(); });
    document.getElementById("hero-next").addEventListener("click", () => { goSlide(slideIndex + 1); restart(); });
    document.querySelectorAll(".hero-dot").forEach((d) => {
      d.addEventListener("click", () => { goSlide(+d.dataset.i); restart(); });
    });
  }

  function goSlide(idx) {
    slideIndex = (idx + SLIDES.length) % SLIDES.length;
    document.querySelectorAll(".hero-slide").forEach((s, i) => s.classList.toggle("active", i === slideIndex));
    document.querySelectorAll(".hero-dot").forEach((d, i) => d.classList.toggle("active", i === slideIndex));
  }
  function restart() { clearInterval(slideTimer); slideTimer = setInterval(() => goSlide(slideIndex + 1), 5000); }

  function renderCategories() {
    document.getElementById("cat-grid").innerHTML = CATEGORIES.map((c) => `
      <a class="cat-card" href="?cat=${encodeURIComponent(c.name)}">
        <span class="cat-icon">${c.icon}</span>
        <h4>${c.name}</h4>
        <small>${c.tagline}</small>
      </a>
    `).join("");
  }

  function cardHTML(p) {
    const off = discountOf(p);
    const liked = window.App.Favorites.isFav(p.id);
    return `
      <article class="product-card reveal">
        <div class="pc-media">
          <button class="pc-wish ${liked ? "wished" : ""}" data-wish="${p.id}" title="Add to wishlist">${liked ? "♥" : "♡"}</button>
          <a href="pages/product.html?id=${p.id}"><img src="${p.images[0]}" alt="${p.name}" loading="lazy"></a>
        </div>
        <div class="pc-body">
          <div class="pc-brand">${p.brand}</div>
          <a class="pc-name" href="pages/product.html?id=${p.id}">${p.name}</a>
          <div class="pc-rating">
            <span class="rating-chip">${p.rating}</span>
            <span class="stars">${ratingStars(p.rating)}</span>
            <span class="pc-reviews">(${p.reviews >= 1000 ? (p.reviews / 1000).toFixed(1) + "k" : p.reviews})</span>
          </div>
          <div class="pc-price-row">
            <span class="pc-price">${formatPrice(p.price)}</span>
            <span class="pc-mrp">${formatPrice(p.mrp)}</span>
            <span class="pc-off">${off}% off</span>
          </div>
          <div class="pc-actions">
            <button class="btn btn-primary" data-add="${p.id}">🛒 Add to Cart</button>
            <button class="btn btn-buy" data-buy="${p.id}">Buy Now</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderGrid(containerId, products) {
    const box = document.getElementById(containerId);
    box.innerHTML = products.map(cardHTML).join("");
    bindCardActions(box);
    // Make cards visible immediately for search results
    setTimeout(() => {
      box.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
    }, 0);
  }

  function bindCardActions(scope) {
    scope.querySelectorAll("[data-wish]").forEach((btn) => {
      if (window.App.Favorites.isFav(btn.dataset.wish)) {
        btn.classList.add("wished");
        btn.textContent = "♥";
      }
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const added = window.App.Favorites.toggleFav(btn.dataset.wish);
        btn.classList.toggle("wished", added);
        btn.textContent = added ? "♥" : "♡";
        toast(added ? "Added to wishlist ❤️" : "Removed from wishlist", added ? "success" : "info");
      });
    });
    scope.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const p = window.App.Cart.add(btn.dataset.add);
        if (p) {
          toast(`Added "${p.name.slice(0, 30)}" to cart`);
          window.ShopUI.openCart();
        }
      });
    });
    scope.querySelectorAll("[data-buy]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.App.Cart.add(btn.dataset.buy);
        window.location.href = "pages/checkout.html";
      });
    });
  }

  function renderDeals(products) {
    const deals = [...products].sort((a, b) => discountOf(b) - discountOf(a)).slice(0, 5);
    document.getElementById("deals-grid").innerHTML = deals.map(cardHTML).join("");
    bindCardActions(document.getElementById("deals-grid"));

    const end = new Date();
    end.setHours(23, 59, 59, 0);
    function tick() {
      const diff = Math.max(0, end - new Date());
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      document.getElementById("cd-h").textContent = String(h).padStart(2, "0");
      document.getElementById("cd-m").textContent = String(m).padStart(2, "0");
      document.getElementById("cd-s").textContent = String(s).padStart(2, "0");
    }
    tick();
    setInterval(tick, 1000);
  }

  function renderRecommendations(products) {
    const picks = products.filter((p) => p.rating >= 4.3).slice(0, 5);
    renderGrid("recommend-grid", picks.length ? picks : products.slice(0, 5));
  }

  function renderRecent() {
    const recent = getRecentlyViewed().filter((p) => p);
    const sec = document.getElementById("recent-section");
    if (!recent.length) { sec.style.display = "none"; return; }
    sec.style.display = "block";
    renderGrid("recent-grid", recent);
  }

  let allProducts = [];

  function renderResults(products) {
    allProducts = products;
    const params = new URLSearchParams(location.search);
    const q = (params.get("search") || "").trim().toLowerCase();
    const cat = params.get("cat");

    const resultBar = document.getElementById("result-bar");
    const mainTitle = document.getElementById("main-title");
    const hero = document.getElementById("hero");
    const categorySection = document.getElementById("category-section");
    const dealsSection = document.getElementById("deals-section");
    const recommendSection = document.getElementById("recommend-section");
    const recentSection = document.getElementById("recent-section");
    const mainProductsSection = document.getElementById("main-products-section");
    let filtered = products;

    if (q) {
      filtered = products.filter((p) =>
        p.name.toLowerCase().includes(q) || (p.brand || "").toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      );
      resultBar.style.display = "flex";
      resultBar.innerHTML = `<h2>Search results for "${params.get("search")}"</h2><span class="count">${filtered.length} products found</span>`;
      mainTitle.textContent = "Best Matches";
      const si = document.getElementById("global-search");
      if (si) si.value = params.get("search");
      // Hide all other sections during search
      if (hero) hero.style.display = "none";
      if (categorySection) categorySection.style.display = "none";
      if (dealsSection) dealsSection.style.display = "none";
      if (recommendSection) recommendSection.style.display = "none";
      if (recentSection) recentSection.style.display = "none";
      if (mainProductsSection) mainProductsSection.style.display = "block";
    } else if (cat) {
      filtered = products.filter((p) => p.category === cat);
      resultBar.style.display = "flex";
      resultBar.innerHTML = `<h2>${cat}</h2><span class="count">${filtered.length} products</span>`;
      mainTitle.textContent = `${cat} Products`;
      // Hide other sections for category view
      if (hero) hero.style.display = "none";
      if (categorySection) categorySection.style.display = "none";
      if (dealsSection) dealsSection.style.display = "none";
      if (recommendSection) recommendSection.style.display = "none";
      if (recentSection) recentSection.style.display = "none";
      if (mainProductsSection) mainProductsSection.style.display = "block";
    } else {
      resultBar.style.display = "none";
      mainTitle.textContent = "Recommended For You";
      // Show all sections on home page
      if (hero) hero.style.display = "block";
      if (categorySection) categorySection.style.display = "block";
      if (dealsSection) dealsSection.style.display = "block";
      if (recommendSection) recommendSection.style.display = "block";
      if (recentSection) recentSection.style.display = "block";
      if (mainProductsSection) mainProductsSection.style.display = "block";
    }
    renderGrid("product-grid", filtered);
  }

  function applySearch(q) {
    const query = (q || "").trim().toLowerCase();
    const resultBar = document.getElementById("result-bar");
    const mainTitle = document.getElementById("main-title");
    const hero = document.getElementById("hero");
    const categorySection = document.getElementById("category-section");
    const dealsSection = document.getElementById("deals-section");
    const recommendSection = document.getElementById("recommend-section");
    const recentSection = document.getElementById("recent-section");
    const mainProductsSection = document.getElementById("main-products-section");
    let filtered = allProducts;

    if (query) {
      filtered = allProducts.filter((p) =>
        p.name.toLowerCase().includes(query) ||
        (p.brand || "").toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
      );
      resultBar.style.display = "flex";
      resultBar.innerHTML = `<h2>Search results for "${q}"</h2><span class="count">${filtered.length} products found</span>`;
      mainTitle.textContent = "Best Matches";
      // Hide all other sections during search
      if (hero) hero.style.display = "none";
      if (categorySection) categorySection.style.display = "none";
      if (dealsSection) dealsSection.style.display = "none";
      if (recommendSection) recommendSection.style.display = "none";
      if (recentSection) recentSection.style.display = "none";
      if (mainProductsSection) mainProductsSection.style.display = "block";
    } else {
      resultBar.style.display = "none";
      mainTitle.textContent = "Recommended For You";
      // Show all sections when clearing search
      if (hero) hero.style.display = "block";
      if (categorySection) categorySection.style.display = "block";
      if (dealsSection) dealsSection.style.display = "block";
      if (recommendSection) recommendSection.style.display = "block";
      if (recentSection) recentSection.style.display = "block";
      if (mainProductsSection) mainProductsSection.style.display = "block";
    }
    renderGrid("product-grid", filtered);
  }

  function wireHomeSearch() {
    const input = document.getElementById("global-search");
    if (!input) return;
    let timer;
    input.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => applySearch(input.value), 220);
    });
    const go = document.getElementById("search-go");
    if (go) go.addEventListener("click", () => applySearch(input.value));
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") applySearch(input.value); });
  }

  function initReveal() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }

  async function init() {
    renderHero();
    renderCategories();
    slideTimer = setInterval(() => goSlide(slideIndex + 1), 5000);

    document.getElementById("product-grid").innerHTML =
      Array.from({ length: 10 }).map(() => `<div class="skeleton" style="height:300px"></div>`).join("");

    const products = await getProducts();
    renderDeals(products);
    renderResults(products);
    renderRecommendations(products);
    renderRecent();
    initReveal();
    wireHomeSearch();

    const cat = new URLSearchParams(location.search).get("cat");
    if (cat) {
      document.querySelectorAll(".cat-chip").forEach((c) => {
        if (c.textContent.trim() === cat) c.classList.add("selected");
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
