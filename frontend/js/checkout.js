(function () {
  const { formatPrice } = window.App;
  const { toast } = window.ShopUI;
  let step = 1;
  let payMethod = "upi";
  let shipping = {};

  function updateStepper() {
    document.querySelectorAll(".step").forEach((s) => {
      const n = +s.dataset.step;
      s.classList.toggle("active", n === step);
      s.classList.toggle("done", n < step);
    });
    document.querySelectorAll(".step-line").forEach((l) => {
      l.classList.toggle("done", +l.dataset.line < step);
    });
  }

  function renderSummary() {
    const items = window.App.Cart.getItems();
    const s = window.App.Cart.getSummary();
    const delivery = s.total >= 499 ? 0 : 49;
    const total = s.total + delivery;

    document.getElementById("checkout-summary").innerHTML = `
      ${items.map(({ product, qty }) => `
        <div class="sum-item">
          <img src="${product.images[0]}" alt="">
          <div class="sum-item-info">
            <div class="sum-item-name">${product.name}</div>
            <div class="sum-item-meta">Qty: ${qty}</div>
          </div>
          <div class="sum-item-price">${formatPrice(product.price * qty)}</div>
        </div>
      `).join("")}
      <div class="price-row" style="margin-top:10px"><span>Subtotal</span><span>${formatPrice(s.total)}</span></div>
      <div class="price-row"><span>Delivery</span><span>${delivery === 0 ? '<span class="green">FREE</span>' : formatPrice(delivery)}</span></div>
      <div class="price-row bold"><span>Total</span><span>${formatPrice(total)}</span></div>
    `;
  }

  function renderShipping() {
    const u = window.App.Auth.currentUser();
    document.getElementById("checkout-main").innerHTML = `
      <div class="form-card">
        <h3>📦 Shipping Address</h3>
        <div class="form-grid">
          <div class="form-field">
            <label>Full Name <span class="req">*</span></label>
            <input id="f-name" value="${(shipping.name || u?.name || "").toString()}" placeholder="e.g. Rahul Sharma">
            <div class="field-error" id="e-name">Required</div>
          </div>
          <div class="form-field">
            <label>Mobile Number <span class="req">*</span></label>
            <input id="f-mobile" value="${shipping.mobile || ""}" placeholder="10-digit mobile" maxlength="10" inputmode="numeric">
            <div class="field-error" id="e-mobile">Required</div>
          </div>
          <div class="form-field full">
            <label>Address (House no, Building, Street) <span class="req">*</span></label>
            <textarea id="f-address">${shipping.address || ""}</textarea>
            <div class="field-error" id="e-address">Required</div>
          </div>
          <div class="form-field">
            <label>City <span class="req">*</span></label>
            <input id="f-city" value="${shipping.city || ""}">
            <div class="field-error" id="e-city">Required</div>
          </div>
          <div class="form-field">
            <label>State <span class="req">*</span></label>
            <select id="f-state">
              <option value="">Select state</option>
              ${STATES.map((st) => `<option ${shipping.state === st ? "selected" : ""}>${st}</option>`).join("")}
            </select>
            <div class="field-error" id="e-state">Required</div>
          </div>
          <div class="form-field">
            <label>Pincode <span class="req">*</span></label>
            <input id="f-pincode" value="${shipping.pincode || ""}" maxlength="6" inputmode="numeric">
            <div class="field-error" id="e-pincode">6-digit pincode</div>
          </div>
        </div>
        <button class="btn btn-buy pay-btn" id="ship-next">Continue to Review →</button>
      </div>
    `;
    document.getElementById("ship-next").onclick = validateShipping;
  }

  const STATES = ["Karnataka", "Maharashtra", "Delhi", "Tamil Nadu", "Telangana", "Uttar Pradesh", "West Bengal", "Gujarat", "Rajasthan", "Kerala", "Punjab", "Haryana", "Other"];

  function validateShipping() {
    const fields = {
      name: document.getElementById("f-name").value.trim(),
      mobile: document.getElementById("f-mobile").value.trim(),
      address: document.getElementById("f-address").value.trim(),
      city: document.getElementById("f-city").value.trim(),
      state: document.getElementById("f-state").value,
      pincode: document.getElementById("f-pincode").value.trim(),
    };
    let ok = true;
    const setErr = (id, show) => { document.getElementById(id).classList.toggle("invalid", show); document.getElementById("e-" + id.replace("f-", "")).classList.toggle("show", show); };
    if (!fields.name) { setErr("f-name", true); ok = false; }
    if (!/^\d{10}$/.test(fields.mobile)) { setErr("f-mobile", true); ok = false; }
    if (fields.address.length < 5) { setErr("f-address", true); ok = false; }
    if (!fields.city) { setErr("f-city", true); ok = false; }
    if (!fields.state) { setErr("f-state", true); ok = false; }
    if (!/^\d{6}$/.test(fields.pincode)) { setErr("f-pincode", true); ok = false; }
    if (!ok) { toast("Please fix the highlighted fields", "error"); return; }

    shipping = fields;
    step = 2;
    updateStepper();
    renderReview();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderReview() {
    const items = window.App.Cart.getItems();
    const s = window.App.Cart.getSummary();
    const delivery = s.total >= 499 ? 0 : 49;
    const total = s.total + delivery;

    document.getElementById("checkout-main").innerHTML = `
      <div class="form-card">
        <h3>🧾 Review Your Order</h3>
        <div style="display:grid;gap:14px">
          ${items.map(({ product, qty }) => `
            <div class="sum-item">
              <img src="${product.images[0]}" alt="">
              <div class="sum-item-info">
                <div class="sum-item-name">${product.name}</div>
                <div class="sum-item-meta">Qty: ${qty} · ${product.brand}</div>
              </div>
              <div class="sum-item-price">${formatPrice(product.price * qty)}</div>
            </div>
          `).join("")}
        </div>

        <div style="margin-top:18px;padding:14px;background:var(--bg-soft);border-radius:10px;font-size:14px">
          <b>Deliver to:</b><br>
          ${shipping.name}, ${shipping.mobile}<br>
          ${shipping.address}, ${shipping.city}, ${shipping.state} — ${shipping.pincode}
        </div>

        <div class="pay-btn-row" style="display:flex;gap:12px;margin-top:20px">
          <button class="btn btn-ghost" id="rev-back">← Back</button>
          <button class="btn btn-buy pay-btn" id="rev-next">Continue to Payment →</button>
        </div>
      </div>
    `;
    document.getElementById("rev-back").onclick = () => { step = 1; updateStepper(); renderShipping(); };
    document.getElementById("rev-next").onclick = () => { step = 3; updateStepper(); renderPayment(); window.scrollTo({ top: 0, behavior: "smooth" }); };
  }

  function renderPayment() {
    const s = window.App.Cart.getSummary();
    const delivery = s.total >= 499 ? 0 : 49;
    const total = s.total + delivery;

    document.getElementById("checkout-main").innerHTML = `
      <div class="form-card">
        <h3>💳 Payment Method</h3>
        <div class="pay-methods">
          <div class="pay-method ${payMethod === "upi" ? "selected" : ""}" data-m="upi">
            <div class="radio"></div><span class="pm-ico">📱</span>
            <div><div class="pm-name">UPI</div><div class="pm-desc">GPay, PhonePe, Paytm</div></div>
          </div>
          <div class="pay-method ${payMethod === "card" ? "selected" : ""}" data-m="card">
            <div class="radio"></div><span class="pm-ico">💳</span>
            <div><div class="pm-name">Credit / Debit Card</div><div class="pm-desc">Visa, Mastercard, RuPay</div></div>
          </div>
          <div class="pay-method ${payMethod === "cod" ? "selected" : ""}" data-m="cod">
            <div class="radio"></div><span class="pm-ico">💵</span>
            <div><div class="pm-name">Cash on Delivery</div><div class="pm-desc">Pay when you receive</div></div>
          </div>
        </div>

        <div id="pay-details" style="margin-top:16px"></div>

        <button class="btn btn-buy pay-btn" id="pay-now">
          <span class="spinner" id="pay-spin"></span>
          <span id="pay-label">Pay ${formatPrice(total)}</span>
        </button>
      </div>
    `;

    renderPayDetails();
    document.querySelectorAll(".pay-method").forEach((m) => {
      m.addEventListener("click", () => {
        payMethod = m.dataset.m;
        document.querySelectorAll(".pay-method").forEach((x) => x.classList.toggle("selected", x === m));
        renderPayDetails();
      });
    });
    document.getElementById("pay-now").onclick = () => placeOrder(total);
  }

  function renderPayDetails() {
    const box = document.getElementById("pay-details");
    if (payMethod === "upi") {
      box.innerHTML = `
        <div class="form-field"><label>UPI ID</label>
          <input id="upi-id" placeholder="yourname@upi" value="user@okhdfcbank">
        </div>`;
    } else if (payMethod === "card") {
      box.innerHTML = `
        <div class="form-grid">
          <div class="form-field full"><label>Card Number</label><input id="card-num" placeholder="1234 5678 9012 3456" maxlength="19" value="4242 4242 4242 4242"></div>
          <div class="form-field"><label>Expiry</label><input id="card-exp" placeholder="MM/YY" value="12/27"></div>
          <div class="form-field"><label>CVV</label><input id="card-cvv" placeholder="***" maxlength="3" type="password" value="123"></div>
        </div>`;
    } else {
      box.innerHTML = `<div style="font-size:14px;color:var(--text-2);background:var(--bg-soft);padding:14px;border-radius:10px">💵 Pay ${formatPrice(window.App.Cart.getSummary().total + (window.App.Cart.getSummary().total >= 499 ? 0 : 49))} in cash when your order arrives.</div>`;
    }
  }

  function savePastOrder(order) {
    try {
      const list = JSON.parse(localStorage.getItem("shopverse_orders")) || [];
      list.unshift(order);
      localStorage.setItem("shopverse_orders", JSON.stringify(list));
    } catch (e) {}
  }

  function getPastOrders() {
    try { return JSON.parse(localStorage.getItem("shopverse_orders")) || []; } catch (e) { return []; }
  }

  function renderOrderHistory(orders) {
    const stepper = document.querySelector(".stepper");
    if (stepper) stepper.style.display = "none";
    const cs = document.getElementById("checkout-side");
    if (cs) cs.style.display = "none";
    const wrap = document.getElementById("checkout-main");
    if (!wrap) return;

    wrap.innerHTML = `
      <div class="form-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px">
          <h3>📦 Your Orders (${orders.length})</h3>
          <div style="display:flex;gap:8px;">
            <a class="btn btn-ghost" href="orders.html" style="font-size:13px;padding:6px 14px;">Manage Orders</a>
            <a class="btn btn-primary" href="../index.html" style="font-size:13px;padding:6px 14px;">Continue Shopping</a>
          </div>
        </div>
        <div class="orders-list">
          ${orders.map(o => `
            <div style="background:var(--bg-soft,#f8fafc);border:1px solid var(--border,#e2e8f0);border-radius:12px;padding:16px;margin-bottom:14px">
              <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border,#e2e8f0);padding-bottom:10px;margin-bottom:10px;">
                <div>
                  <span style="font-weight:700;color:var(--primary,#2563eb);">#${o.orderId}</span>
                  <span style="color:var(--text-3,#64748b);font-size:13px;margin-left:10px">${o.date}</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <span style="background:#dcfce7;color:#166534;font-size:12px;font-weight:600;padding:4px 10px;border-radius:20px">✓ Confirmed</span>
                  <button class="btn btn-ghost del-order-btn" data-id="${o.orderId}" style="color:#ef4444;padding:2px 8px;font-size:12px;border-color:#fecaca;">🗑 Delete</button>
                </div>
              </div>
              <div style="margin-bottom:10px">
                ${(o.items || []).map(it => `
                  <div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:4px">
                    <span>${it.name} (x${it.qty})</span>
                    <b>${formatPrice(it.price * it.qty)}</b>
                  </div>
                `).join("")}
              </div>
              <div style="display:flex;justify-content:space-between;font-weight:700;border-top:1px dashed var(--border,#cbd5e1);padding-top:8px">
                <span>Total Paid (${o.payMethod ? o.payMethod.toUpperCase() : "PAID"})</span>
                <span>${formatPrice(o.total)}</span>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    wrap.querySelectorAll(".del-order-btn").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm(`Delete order #${btn.dataset.id}?`)) return;
        let list = getPastOrders().filter((o) => String(o.orderId) !== String(btn.dataset.id));
        localStorage.setItem("shopverse_orders", JSON.stringify(list));
        try {
          await fetch(`${window.App.API_BASE}/orders/${encodeURIComponent(btn.dataset.id)}`, { method: "DELETE" });
        } catch (e) {}
        toast("Order deleted", "info");
        renderOrderHistory(list);
      };
    });
  }

  async function placeOrder(total) {
    const btn = document.getElementById("pay-now");
    const label = document.getElementById("pay-label");
    const spin = document.getElementById("pay-spin");
    btn.disabled = true;
    spin.classList.add("show");
    label.textContent = "Processing payment...";

    const items = window.App.Cart.getItems().map(({ product, qty }) => ({ id: product.id, name: product.name, qty, price: product.price }));

    await new Promise((r) => setTimeout(r, 1500));

    let orderId = "SV" + Date.now().toString(36).toUpperCase();
    const payload = {
      orderId,
      userId: window.App.Auth.currentUser()?.email || "guest",
      items,
      totalAmount: total,
      subtotal: total,
      paymentMethod: payMethod,
      shippingAddress: { ...shipping },
      status: "Confirmed"
    };

    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 2500);
      const res = await fetch(`${window.App.API_BASE}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      }).finally(() => clearTimeout(t));
      if (res.ok) {
        const d = await res.json();
        if (d.orderId) orderId = d.orderId;
      }
    } catch (e) { }

    const placedOrderRecord = {
      orderId,
      date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      items: [...items],
      total,
      payMethod,
      shipping: { ...shipping },
      status: "Confirmed"
    };
    savePastOrder(placedOrderRecord);

    window.App.Cart.clear();
    renderSuccess(orderId, total, payMethod);
  }

  function renderSuccess(orderId, total, method) {
    const methodLabel = method === "upi" ? "UPI" : method === "card" ? "Card" : "Cash on Delivery";
    document.querySelector(".stepper").style.display = "none";
    document.getElementById("checkout-side").style.display = "none";
    document.getElementById("checkout-main").innerHTML = `
      <div class="form-card">
        <div class="success-screen">
          <div class="success-ico">
            <svg viewBox="0 0 24 24" fill="none" stroke="#388e3c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/></svg>
          </div>
          <h2>Order Confirmed! 🎉</h2>
          <p>Thank you for shopping with ShopVerse.</p>
          <p>Order ID: <span class="order-id">#${orderId}</span></p>
          <p>Amount paid (${methodLabel}): <b>${formatPrice(total)}</b></p>
          <p style="font-size:13px;color:var(--text-3);margin-top:6px">Your order is confirmed and will be delivered in 2-4 business days.</p>
          <div class="success-actions" style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:20px;">
            <a class="btn btn-primary" href="orders.html">View My Orders 🧾</a>
            <a class="btn btn-ghost" href="../index.html">Continue Shopping</a>
            <button class="btn btn-ghost" id="print-receipt">Print Receipt</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById("print-receipt").onclick = () => window.print();
    toast("Order Confirmed 🎉");
  }

  async function init() {
    await window.App.getProducts();
    const items = window.App.Cart.getItems();
    if (!items.length) {
      document.getElementById("checkout-main").innerHTML = `
        <div class="form-card"><div class="cart-empty" style="text-align:center;padding:40px 20px;">
          <span class="de-ico" style="font-size:48px;display:block;margin-bottom:12px;">🛒</span>
          <h3 style="font-size:20px;font-weight:700;margin-bottom:8px;">Your cart is empty</h3>
          <p style="color:var(--text-3);margin-bottom:20px;">Add items to your cart before proceeding to checkout.</p>
          <a class="btn btn-primary" href="../index.html">Start Shopping</a>
        </div></div>`;
      const cs = document.getElementById("checkout-side");
      if (cs) cs.innerHTML = "";
      return;
    }
    renderSummary();
    renderShipping();
    updateStepper();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
