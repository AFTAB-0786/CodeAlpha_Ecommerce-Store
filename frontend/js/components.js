/* =========================================================
   components.js — Shared UI
   - Injects sticky header, mega-search, cart drawer, footer
   - Toast notifications, mobile menu, auth-aware profile menu
   - Wires live cart badge to the Cart store
   ========================================================= */

(function () {
  const { formatPrice } = window.App;

  /* ---------- Favorites store (localStorage) ---------- */
  const FAV_KEY = "shopverse_favorites";
  const favListeners = [];
  function loadFavs() {
    try {
      const raw = JSON.parse(localStorage.getItem(FAV_KEY)) || [];
      return Array.isArray(raw) ? raw.filter((id) => id && id !== "undefined" && id !== "null") : [];
    } catch (e) {
      return [];
    }
  }
  function saveFavs(list) {
    const clean = (Array.isArray(list) ? list : []).filter((id) => id && id !== "undefined" && id !== "null");
    localStorage.setItem(FAV_KEY, JSON.stringify(clean));
    favListeners.forEach((fn) => fn(clean.length));
  }
  function toggleFav(id) {
    if (!id || id === "undefined" || id === "null") return false;
    let list = loadFavs();
    const sid = String(id).trim();
    const i = list.findIndex((x) => String(x) === sid);
    let added = false;
    if (i >= 0) {
      list.splice(i, 1);
      added = false;
    } else {
      list.unshift(sid);
      added = true;
    }
    saveFavs(list);
    return added;
  }
  function isFav(id) {
    if (!id) return false;
    const sid = String(id).trim();
    return loadFavs().some((x) => String(x) === sid);
  }
  function getFavs() { return loadFavs().map((id) => window.App.findProduct(id)).filter(Boolean); }
  window.App.Favorites = {
    toggleFav, isFav, getFavs, getCount: () => loadFavs().length,
    subscribe: (fn) => { favListeners.push(fn); fn(loadFavs().length); },
  };

  function updateFavBadge(count) {
    const b = document.getElementById("fav-count");
    if (b) {
      b.textContent = count;
      b.classList.toggle("has", count > 0);
    }
  }

  /* ---------- Path resolution (works from any page) ---------- */
  const page = (slug) => (window.SHOPVERSE_ROOT || "") + slug;
  const isOnPage = (slug) => window.location.pathname.endsWith(slug);

  /* ---------- Toast ---------- */
  function toast(message, type = "success") {
    let wrap = document.getElementById("toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "toast-wrap";
      document.body.appendChild(wrap);
    }
    const t = document.createElement("div");
    t.className = `toast toast-${type}`;
    const icon = type === "success" ? "✓" : type === "error" ? "✕" : "ℹ";
    t.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;
    wrap.appendChild(t);
    requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => {
      t.classList.remove("show");
      setTimeout(() => t.remove(), 300);
    }, 2600);
  }

  /* ---------- Cart drawer render ---------- */
  function renderCartItems() {
    const items = window.App.Cart.getItems();
    const list = document.getElementById("drawer-items");
    const empty = document.getElementById("drawer-empty");
    const foot = document.getElementById("drawer-foot");
    if (!list) return;
    if (!items.length) {
      list.innerHTML = "";
      empty.style.display = "flex";
      foot.style.display = "none";
      return;
    }
    empty.style.display = "none";
    foot.style.display = "block";
    list.innerHTML = items.map(({ product, qty }) => `
      <div class="drawer-item">
        <img src="${product.images[0]}" alt="${product.name}">
        <div class="drawer-item-info">
          <a class="drawer-item-name" href="${page("pages/product.html")}?id=${product.id}">${product.name}</a>
          <div class="drawer-item-price">${formatPrice(product.price)} <span class="drawer-item-mrp">${formatPrice(product.mrp)}</span></div>
          <div class="qty-stepper small">
            <button class="qty-btn" data-act="dec" data-id="${product.id}">−</button>
            <span class="qty-val">${qty}</span>
            <button class="qty-btn" data-act="inc" data-id="${product.id}">+</button>
          </div>
        </div>
        <button class="drawer-item-remove" data-remove="${product.id}" title="Remove">🗑</button>
      </div>
    `).join("");

    const s = window.App.Cart.getSummary();
    document.getElementById("drawer-subtotal").textContent = formatPrice(s.total);
  }

  function updateCartBadge(summary) {
    const badge = document.getElementById("cart-count");
    if (badge) {
      badge.textContent = summary.count;
      badge.classList.toggle("has", summary.count > 0);
      badge.classList.add("pop");
      setTimeout(() => badge.classList.remove("pop"), 400);
    }
    const drawerTotal = document.getElementById("drawer-subtotal");
    if (drawerTotal) drawerTotal.textContent = formatPrice(summary.total);
  }

  function openDrawer() {
    renderCartItems();
    document.getElementById("cart-drawer").classList.add("open");
    document.body.classList.add("drawer-open");
  }
  function closeDrawer() {
    document.getElementById("cart-drawer").classList.remove("open");
    document.body.classList.remove("drawer-open");
  }

  /* ---------- Header ---------- */
  function headerHTML() {
    return `
    <header class="site-header" id="site-header">
      <div class="container header-inner">
        <button class="hamburger" id="hamburger" aria-label="Menu">☰</button>

        <a class="brand" href="${page("index.html")}">
          <span class="brand-mark">🛍️</span>
          <span class="brand-text">Shop<b>Verse</b></span>
        </a>

        <div class="search-wrap">
          <div class="search-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
            <input id="global-search" autocomplete="off" placeholder="Search for products, brands and more...">
            <button class="search-go" id="search-go">Search</button>
          </div>
          <div class="search-suggest" id="search-suggest"></div>
        </div>

        <nav class="header-nav">
          <a class="nav-link" href="${page("pages/liked.html")}">
            <span class="nav-ico">♥</span><span class="nav-label">Liked</span>
          </a>

          <a class="nav-link" id="cart-link" href="${page("pages/cart.html")}">
            <span class="nav-ico">🛒</span><span class="nav-label">Cart</span>
          </a>

          <a class="nav-link" href="${page("pages/orders.html")}">
            <span class="nav-ico">🧾</span><span class="nav-label">Orders</span>
          </a>

          <a class="nav-link" id="logout-nav-link" href="${page("pages/login.html")}">
            <span class="nav-ico">🚪</span><span class="nav-label">Logout</span>
          </a>
        </nav>
      </div>

      <div class="category-bar container" id="category-bar"></div>
    </header>

    <div class="mobile-menu" id="mobile-menu"></div>
    <div class="overlay" id="overlay"></div>
    `;
  }

  function renderProfileDropdown() {
    const dd = document.getElementById("profile-dropdown");
    const label = document.getElementById("profile-label");
    const user = window.App.Auth.currentUser();
    if (user) {
      label.textContent = user.name.split(" ")[0];
      dd.innerHTML = `
        <div class="dd-user">Hi, <b>${user.name}</b><br><small>${user.email}</small></div>
        <a class="dd-link" href="${page("pages/checkout.html")}">🧾 My Orders</a>
<a class="dd-link" href="${page("pages/cart.html")}">🛒 My Cart</a>
        <button class="dd-link danger" id="logout-btn">↪ Logout</button>
      `;
      document.getElementById("logout-btn").onclick = () => {
        window.App.Auth.logout();
        toast("Logged out successfully", "info");
      };
    } else {
      label.textContent = "Login";
      dd.innerHTML = `
        <a class="dd-link" href="${page("pages/login.html")}">🔑 Login</a>
        <a class="dd-link" href="${page("pages/register.html")}">📝 Create Account</a>
      `;
    }
  }

  function renderCategories() {
    const bar = document.getElementById("category-bar");
    bar.innerHTML = window.App.CATEGORIES.map((c) => `
      <a class="cat-chip" href="${page("index.html")}?cat=${encodeURIComponent(c.name)}">
        <span class="cat-ico">${c.icon}</span><span>${c.name}</span>
      </a>
    `).join("") + `
      <a class="cat-chip" href="${page("index.html")}?tab=deals">🔥 Deals</a>
    `;
  }

  function renderMobileMenu() {
    const user = window.App.Auth.currentUser();
    document.getElementById("mobile-menu").innerHTML = `
      <div class="mm-head">
        <b>${user ? "Hi, " + user.name : "Menu"}</b>
        <button class="mm-close" id="mm-close">✕</button>
      </div>
<a class="mm-link" href="${page("index.html")}">🏠 Home</a>
      <a class="mm-link" href="${page("pages/liked.html")}">♥ Liked</a>
      <a class="mm-link" href="${page("pages/cart.html")}">🛒 Cart</a>
      <a class="mm-link" href="${page("pages/checkout.html")}">🧾 Orders</a>
      ${user ? `<button class="mm-link" id="mm-logout">↪ Logout</button>` : `
        <a class="mm-link" href="${page("pages/login.html")}">🔑 Login</a>
        <a class="mm-link" href="${page("pages/register.html")}">📝 Register</a>`}
      <div class="mm-cats">
        ${window.App.CATEGORIES.map((c) => `<a href="${page("index.html")}?cat=${encodeURIComponent(c.name)}">${c.icon} ${c.name}</a>`).join("")}
      </div>
    `;
    const close = document.getElementById("mm-close");
    if (close) close.onclick = closeMobile;
    const lo = document.getElementById("mm-logout");
    if (lo) lo.onclick = () => { window.App.Auth.logout(); parent.location.reload(); };
  }

  function openMobile() {
    document.getElementById("mobile-menu").classList.add("open");
    document.getElementById("overlay").classList.add("show");
  }
  function closeMobile() {
    document.getElementById("mobile-menu").classList.remove("open");
    document.getElementById("overlay").classList.remove("show");
  }

  /* ---------- Live search suggestions ---------- */
  async function wireSearch() {
    const input = document.getElementById("global-search");
    const suggest = document.getElementById("search-suggest");
    const products = await window.App.getProducts();
    let timer;

    input.addEventListener("input", () => {
      clearTimeout(timer);
      const q = input.value.trim().toLowerCase();
      if (!q) { suggest.classList.remove("show"); return; }
      timer = setTimeout(() => {
        const res = products.filter((p) =>
          p.name.toLowerCase().includes(q) ||
          (p.brand || "").toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q)
        ).slice(0, 8);
        if (!res.length) {
          suggest.innerHTML = `<div class="ss-empty">No results for "${q}"</div>`;
        } else {
          suggest.innerHTML = res.map((p) => `
            <a class="ss-item" href="${page("pages/product.html")}?id=${p.id}">
              <img src="${p.images[0]}" alt="">
              <div class="ss-info">
                <span class="ss-name">${p.name}</span>
                <span class="ss-meta">${p.brand} • ${p.category}</span>
              </div>
              <span class="ss-price">${formatPrice(p.price)}</span>
            </a>
          `).join("") + `<div class="ss-all" data-q="${q}">View all results →</div>`;
        }
        suggest.classList.add("show");
      }, 180);
    });

    document.addEventListener("click", (e) => {
      if (!suggest.contains(e.target) && e.target.id !== "global-search") suggest.classList.remove("show");
    });
    suggest.addEventListener("click", (e) => {
      const all = e.target.closest(".ss-all");
      if (all) {
        e.preventDefault();
        window.location.href = page("index.html") + "?search=" + encodeURIComponent(all.dataset.q);
      }
    });
    const go = document.getElementById("search-go");
    go.addEventListener("click", () => {
      const q = input.value.trim();
      window.location.href = page("index.html") + (q ? "?search=" + encodeURIComponent(q) : "");
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const q = input.value.trim();
        window.location.href = page("index.html") + (q ? "?search=" + encodeURIComponent(q) : "");
      }
    });
  }

  /* ---------- Footer ---------- */
  const footerHTML = `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div class="footer-col brand-col">
          <div class="brand"><span class="brand-mark">🛍️</span><span class="brand-text">Shop<b>Verse</b></span></div>
          <p>Your one-stop destination for electronics, fashion, home and more. Shop smart, live better.</p>
          <div class="social">
            <a href="#" aria-label="Facebook">f</a><a href="#" aria-label="Instagram">◎</a>
            <a href="#" aria-label="Twitter">𝕏</a><a href="#" aria-label="YouTube">▶</a>
          </div>
        </div>
        <div class="footer-col">
          <h4>Shop</h4>
          <a href="${page("index.html")}?cat=Electronics">Electronics</a>
          <a href="${page("index.html")}?cat=Fashion">Fashion</a>
          <a href="${page("index.html")}?cat=Home">Home & Living</a>
          <a href="${page("index.html")}?cat=Footwear">Footwear</a>
          <a href="${page("index.html")}?cat=Accessories">Accessories</a>
        </div>
        <div class="footer-col">
          <h4>Help</h4>
          <a href="#">Payments</a><a href="#">Shipping</a>
          <a href="#">Returns</a><a href="#">FAQ</a>
        </div>
        <div class="footer-col">
          <h4>Company</h4>
          <a href="#">About Us</a><a href="#">Careers</a>
          <a href="#">Press</a><a href="#">Contact</a>
        </div>
        <div class="footer-col">
          <h4>Stay in touch</h4>
          <p>Get exclusive deals & updates.</p>
          <form class="newsletter" id="newsletter">
            <input type="email" placeholder="Your email">
            <button type="submit">→</button>
          </form>
          <div class="pay-badges">
            <span>VISA</span><span>Mastercard</span><span>UPI</span><span>PayPal</span>
          </div>
        </div>
      </div>
<div class="footer-bottom container">
        © 2025 ShopVerse. All rights reserved. | Prices shown are indicative.
      </div>
      <div class="credit-line">This Website is created by <span class="credit-name">AFTAB</span></div>
    </footer>
    <button id="back-top" title="Back to top">↑</button>
  `;

  /* ---------- Cart drawer HTML ---------- */
  const drawerHTML = `
    <aside class="cart-drawer" id="cart-drawer" aria-label="Cart">
      <div class="drawer-head">
        <h3>My Cart <span class="drawer-count" id="drawer-count"></span></h3>
        <button class="drawer-close" id="drawer-close">✕</button>
      </div>
      <div class="drawer-body">
        <div class="drawer-empty" id="drawer-empty">
          <span class="de-ico">🛒</span>
          <p>Your cart is empty</p>
          <a class="btn btn-primary" href="${page("index.html")}">Start Shopping</a>
        </div>
        <div class="drawer-items" id="drawer-items"></div>
      </div>
      <div class="drawer-foot" id="drawer-foot">
        <div class="drawer-sub"><span>Subtotal</span><b id="drawer-subtotal">₹0</b></div>
        <a class="btn btn-primary w100" id="drawer-view-cart" href="${page("pages/cart.html")}">View Cart</a>
        <a class="btn btn-buy w100" href="${page("pages/checkout.html")}">Proceed to Checkout →</a>
      </div>
    </aside>
  `;

  /* ---------- Auth guard: require login before browsing ---------- */
  function authGuard() {
    const isAuthPage = !!document.querySelector(".auth-wrap");
    if (isAuthPage) return; // never block the login/register page
    const loggedIn = window.App.Auth && window.App.Auth.isLoggedIn();
    if (!loggedIn) {
      const loginUrl = page("pages/login.html");
      if (window.location.href.indexOf(loginUrl) === -1) {
        window.location.replace(loginUrl);
      }
    }
  }

  /* ---------- Init ---------- */
  function init() {
    authGuard();
    const body = document.body;
    const isAuthPage = !!document.querySelector(".auth-wrap");
    // If not logged in and not on auth page, init() was aborted by redirect
    if (!window.App.Auth.isLoggedIn() && !isAuthPage) return;

    // Inject header + footer + drawer (skip header/footer on full-screen auth pages)
    if (!isAuthPage) {
      const headerPlaceholder = document.createElement("div");
      headerPlaceholder.innerHTML = headerHTML();
      body.insertBefore(headerPlaceholder.firstElementChild, body.firstChild);

      const footerHolder = document.createElement("div");
      footerHolder.innerHTML = footerHTML;
      body.appendChild(footerHolder.firstElementChild);
    }

    const drawerHolder = document.createElement("div");
    drawerHolder.innerHTML = drawerHTML;
    body.appendChild(drawerHolder.firstElementChild);

    // Cart drawer events (drawer is injected on every page)
    document.getElementById("drawer-close").onclick = closeDrawer;

    // ---------- Header-dependent wiring (only when header exists) ----------
    if (!isAuthPage) {
      // Sticky header on scroll
      const header = document.getElementById("site-header");
      window.addEventListener("scroll", () => {
        header.classList.toggle("scrolled", window.scrollY > 10);
        const bt = document.getElementById("back-top");
        if (bt) bt.classList.toggle("show", window.scrollY > 400);
      });

      // Back to top
      const bt = document.getElementById("back-top");
      bt.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

      document.getElementById("overlay").onclick = () => { closeDrawer(); closeMobile(); };
      document.getElementById("hamburger").onclick = openMobile;

      // Cart drawer item actions (event delegation)
      document.getElementById("cart-drawer").addEventListener("click", (e) => {
        const rm = e.target.closest("[data-remove]");
        if (rm) { window.App.Cart.remove(rm.dataset.remove); toast("Removed from cart", "info"); return; }
        const btn = e.target.closest(".qty-btn");
        if (btn) {
          const id = btn.dataset.id;
          const cur = window.App.Cart.getItems().find((i) => i.id === id);
          if (!cur) return;
          if (btn.dataset.act === "inc") {
            window.App.Cart.setQty(id, cur.qty + 1);
          } else {
            if (cur.qty <= 1) {
              window.App.Cart.remove(id);
              toast("Removed from cart", "info");
            } else {
              window.App.Cart.setQty(id, cur.qty - 1);
            }
          }
        }
      });

      // Logout button - delay to ensure element exists
      setTimeout(() => {
        const logoutBtn = document.getElementById("navbar-logout");
        if (logoutBtn) {
          logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            window.App.Auth.logout();
            toast("Logged out successfully", "info");
            setTimeout(() => {
              window.location.href = page("pages/login.html");
            }, 300);
          });
          // Show/hide logout button based on auth state
          const updateLogoutBtn = () => {
            logoutBtn.style.display = window.App.Auth.isLoggedIn() ? "inline-flex" : "none";
          };
          updateLogoutBtn();
          window.addEventListener("auth:change", updateLogoutBtn);
        }
      }, 0);

      // Enforce auth check on non-auth pages
      const isAuthPage = window.location.pathname.includes("login.html") || window.location.pathname.includes("register.html");
      if (!window.App.Auth.isLoggedIn() && !isAuthPage) {
        window.location.href = page("pages/login.html");
        return;
      }

      // Logout nav link handler
      const logoutLink = document.getElementById("logout-nav-link");
      if (logoutLink) {
        logoutLink.addEventListener("click", (e) => {
          e.preventDefault();
          window.App.Auth.logout();
          toast("Logged out successfully", "info");
          setTimeout(() => { window.location.href = page("pages/login.html"); }, 300);
        });
      }

      // Profile / Login button
      const prof = document.getElementById("profile-trigger");
      if (prof) {
        prof.addEventListener("click", (e) => {
          e.stopPropagation();
          // If not logged in, go to the login page instead of opening a dropdown
          if (!window.App.Auth.isLoggedIn()) {
            window.location.href = page("pages/login.html");
            return;
          }
          document.getElementById("profile-dropdown").classList.toggle("open");
        });
        document.addEventListener("click", (e) => {
          if (!e.target.closest(".profile-nav")) document.getElementById("profile-dropdown").classList.remove("open");
        });
      }

      // Auth + cart subscriptions
      window.App.Auth.subscribe = window.App.Auth.subscribe || (() => { });
      window.addEventListener("auth:change", renderProfileDropdown);
      renderProfileDropdown();

      window.App.Cart.subscribe(updateCartBadge);
      window.App.Favorites.subscribe(updateFavBadge);

      renderCategories();
      renderMobileMenu();
      wireSearch();

      // Newsletter
      const nl = document.getElementById("newsletter");
      if (nl) nl.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = nl.querySelector("input");
        if (window.App.Auth.isValidEmail(input.value)) {
          toast("Subscribed! Check your inbox 📬");
          input.value = "";
        } else toast("Please enter a valid email", "error");
      });

      // Highlight current page nav
      document.querySelectorAll(".cat-chip").forEach((c) => c.classList.remove("active"));
    }
  }

  /* Expose */
  window.App.renderCartItems = renderCartItems;
  window.App.openCart = openDrawer;
  window.ShopUI = { toast, openCart: openDrawer, closeCart: closeDrawer };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
