(function () {
  const { formatPrice } = window.App;
  const { toast } = window.ShopUI;
  let appliedCoupon = null;

  function render() {
    const wrap = document.getElementById("cart-wrap");
    if (!wrap) return;

    const items = window.App.Cart.getItems();
    const countLabel = document.getElementById("cart-count-label");
    if (countLabel) {
      countLabel.textContent = `${items.length} item${items.length === 1 ? "" : "s"}`;
    }

    if (!items.length) {
      wrap.innerHTML = `
        <div class="cart-items" style="grid-column: 1 / -1; width: 100%;">
          <div class="cart-empty">
            <span class="de-ico">🛒</span>
            <h3>Your cart is empty</h3>
            <p>Looks like you haven't added anything to your cart yet.</p>
            <a class="btn btn-primary" href="../index.html">Start Shopping</a>
          </div>
        </div>
      `;
      return;
    }

    const s = window.App.Cart.getSummary();
    const delivery = s.total >= 499 ? 0 : 49;
    const couponDiscount = appliedCoupon ? appliedCoupon.value : 0;
    const total = Math.max(0, s.total - couponDiscount + delivery);

    wrap.innerHTML = `
      <div class="cart-items" id="cart-items">
        ${items.map(({ product, qty }) => `
          <div class="cart-item" data-id="${product.id}">
            <a class="ci-img" href="product.html?id=${product.id}">
              <img src="${product.images && product.images[0] ? product.images[0] : product.image}" alt="${product.name}">
            </a>
            <div class="ci-info">
              <a class="ci-name" href="product.html?id=${product.id}">${product.name}</a>
              <div class="ci-brand">${product.brand || "ShopVerse"}</div>
              <div class="ci-rating">
                <span class="rating-chip">${product.rating || 4.0} ★</span>
                <span class="stars">${window.App.ratingStars(product.rating || 4.0)}</span>
              </div>
              <div class="ci-price-row">
                <span class="ci-price">${formatPrice(product.price)}</span>
                <span class="ci-mrp">${formatPrice(product.mrp)}</span>
                <span class="ci-off">${window.App.discountOf(product)}% off</span>
              </div>
            </div>
            <div class="ci-side">
              <div class="ci-controls">
                <div class="qty-stepper">
                  <button class="qty-btn" data-act="dec" data-id="${product.id}">−</button>
                  <span class="qty-val">${qty}</span>
                  <button class="qty-btn" data-act="inc" data-id="${product.id}">+</button>
                </div>
                <button class="ci-remove" data-remove="${product.id}">🗑 Remove</button>
              </div>
            </div>
          </div>
        `).join("")}
      </div>

      <aside class="price-card" id="price-card">
        <h3>Price Details</h3>
        <div id="price-rows">
          <div class="price-row">
            <span>Price (${s.count} items)</span><span>${formatPrice(s.mrp)}</span>
          </div>
          <div class="price-row">
            <span>Discount</span><span class="green">− ${formatPrice(s.discount)}</span>
          </div>
          ${appliedCoupon ? `
          <div class="price-row">
            <span>Coupon (${appliedCoupon.coupon.code})</span><span class="green">− ${formatPrice(couponDiscount)}</span>
          </div>` : ""}
          <div class="price-row">
            <span>Delivery Charges</span>
            <span>${delivery === 0 ? '<span class="green">FREE</span>' : formatPrice(delivery)}</span>
          </div>
          <div class="price-row bold">
            <span>Total Amount</span><span>${formatPrice(total)}</span>
          </div>
          ${(s.discount + couponDiscount) > 0 ? `<div class="savings">You save ${formatPrice(s.discount + couponDiscount)} on this order 🎉</div>` : ""}
        </div>

        <div class="coupon-section" style="margin-top:16px;border-top:1px solid var(--border,#e2e8f0);padding-top:16px;">
          <div style="display:flex;gap:8px;">
            <input type="text" id="coupon-input" placeholder="Enter coupon (e.g. SAVE10)" value="${appliedCoupon ? appliedCoupon.coupon.code : ""}" style="flex:1;padding:8px 12px;border:1px solid var(--border,#ccc);border-radius:6px;text-transform:uppercase;">
            <button class="btn btn-ghost" id="coupon-apply" style="padding:8px 14px;">Apply</button>
          </div>
          <div id="coupon-msg" style="font-size:12px;margin-top:6px;display:none;"></div>
        </div>

        <button class="btn btn-buy place-order" id="checkout-btn" style="margin-top:16px;width:100%;">Proceed to Checkout →</button>
      </aside>
    `;

    wireCardEvents();
    wireCouponEvents();
  }

  function wireCardEvents() {
    const wrap = document.getElementById("cart-wrap");
    if (!wrap) return;

    wrap.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.onclick = () => {
        window.App.Cart.remove(btn.dataset.remove);
        toast("Removed from cart", "info");
        render();
      };
    });

    wrap.querySelectorAll(".qty-btn").forEach((btn) => {
      btn.onclick = () => {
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
        render();
      };
    });

    const checkoutBtn = document.getElementById("checkout-btn");
    if (checkoutBtn) {
      checkoutBtn.onclick = () => {
        if (!window.App.Cart.getItems().length) {
          toast("Your cart is empty", "error");
          return;
        }
        window.location.href = "checkout.html";
      };
    }
  }

  function wireCouponEvents() {
    const input = document.getElementById("coupon-input");
    const applyBtn = document.getElementById("coupon-apply");
    const msg = document.getElementById("coupon-msg");
    if (!input || !applyBtn || !msg) return;

    applyBtn.onclick = () => {
      const code = input.value.trim();
      const s = window.App.Cart.getSummary();
      const res = window.App.Cart.applyCoupon(code, s.total);
      msg.style.display = "block";
      if (!res.ok) {
        msg.style.color = "#dc2626";
        msg.textContent = res.message;
        appliedCoupon = null;
      } else {
        appliedCoupon = res;
        msg.style.color = "#16a34a";
        msg.textContent = res.message;
        toast(res.message);
      }
      render();
    };
  }

  window.App.Cart.subscribe(() => {
    if (document.getElementById("cart-wrap")) render();
  });

  async function init() {
    await window.App.getProducts();
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
