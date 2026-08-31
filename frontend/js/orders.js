(function () {
  const { formatPrice } = window.App;
  const { toast } = window.ShopUI;

  const ORDERS_KEY = "shopverse_orders";
  const DELETED_KEY = "shopverse_deleted_orders";

  function getLocalOrders() {
    try {
      return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveLocalOrders(list) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
  }

  function getDeletedSet() {
    try {
      const arr = JSON.parse(localStorage.getItem(DELETED_KEY)) || [];
      return new Set(arr.map(String));
    } catch (e) {
      return new Set();
    }
  }

  function markDeleted(id) {
    if (!id) return;
    const s = getDeletedSet();
    s.add(String(id));
    localStorage.setItem(DELETED_KEY, JSON.stringify(Array.from(s)));
  }

  async function fetchOrders() {
    const user = window.App.Auth.currentUser();
    const local = getLocalOrders();
    const deletedSet = getDeletedSet();

    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 2500);
      const url = user?.email
        ? `${window.App.API_BASE}/orders?userId=${encodeURIComponent(user.email)}`
        : `${window.App.API_BASE}/orders`;
      const res = await fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(t));
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          // Normalize server orders
          const serverList = data
            .map((o) => ({
              orderId: o.orderId || (o._id ? o._id.toString().slice(-8).toUpperCase() : "SV000"),
              _id: o._id,
              date: o.createdAt
                ? new Date(o.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "Recent",
              items: o.items || [],
              total: o.totalAmount || o.total || 0,
              payMethod: o.paymentMethod || "UPI",
              status: o.status || "Confirmed",
              shipping: o.shippingAddress || {},
            }))
            .filter((o) => !deletedSet.has(String(o.orderId)) && !deletedSet.has(String(o._id)));

          // Merge local and server without duplicates
          const orderMap = new Map();
          serverList.forEach((o) => orderMap.set(String(o.orderId), o));
          local.forEach((o) => {
            if (!deletedSet.has(String(o.orderId)) && !deletedSet.has(String(o._id))) {
              if (!orderMap.has(String(o.orderId))) {
                orderMap.set(String(o.orderId), o);
              }
            }
          });

          const finalList = Array.from(orderMap.values());
          saveLocalOrders(finalList);
          return finalList;
        }
      }
    } catch (e) {}

    // Fallback: return cleaned local orders
    const filteredLocal = local.filter(
      (o) => !deletedSet.has(String(o.orderId)) && !deletedSet.has(String(o._id))
    );
    saveLocalOrders(filteredLocal);
    return filteredLocal;
  }

  async function deleteOrder(orderId) {
    if (!confirm(`Are you sure you want to permanently delete order #${orderId}?`)) return;

    markDeleted(orderId);

    // Remove from local storage immediately
    let list = getLocalOrders().filter(
      (o) => String(o.orderId) !== String(orderId) && String(o._id) !== String(orderId)
    );
    saveLocalOrders(list);

    // Call backend API to delete permanently from MongoDB
    try {
      await fetch(`${window.App.API_BASE}/orders/${encodeURIComponent(orderId)}`, {
        method: "DELETE",
      });
    } catch (e) {}

    toast(`Order #${orderId} deleted permanently`, "info");
    render();
  }

  function reorderItems(items) {
    if (!items || !items.length) return;
    items.forEach((it) => {
      window.App.Cart.add(it.id || it.productId || it.name, it.qty || 1);
    });
    toast("Items added to your cart! 🛒");
    setTimeout(() => {
      window.location.href = "cart.html";
    }, 600);
  }

  async function render() {
    await window.App.getProducts();
    const container = document.getElementById("orders-container");
    const countLabel = document.getElementById("orders-count");
    if (!container) return;

    const orders = await fetchOrders();

    if (countLabel) {
      countLabel.textContent = `${orders.length} order${orders.length === 1 ? "" : "s"}`;
    }

    if (!orders || !orders.length) {
      container.innerHTML = `
        <div class="cart-empty" style="background:var(--card-bg,#fff);border:1px solid var(--border,#e2e8f0);border-radius:14px;padding:48px 20px;text-align:center;">
          <span class="de-ico" style="font-size:48px;display:block;margin-bottom:12px">🧾</span>
          <h3 style="font-size:20px;font-weight:700;margin-bottom:8px">No Orders Placed Yet</h3>
          <p style="color:var(--text-3,#64748b);margin-bottom:20px">Your order history is empty. Once you place an order, you can view, track, and manage it here.</p>
          <a class="btn btn-primary" href="../index.html">Start Shopping Now</a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:18px;">
        ${orders
          .map(
            (o) => `
          <div class="order-card" style="background:var(--card-bg,#ffffff);border:1px solid var(--border,#e2e8f0);border-radius:14px;box-shadow:0 2px 8px rgba(0,0,0,0.04);overflow:hidden;">
            <!-- Header -->
            <div style="background:var(--bg-soft,#f8fafc);padding:14px 18px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid var(--border,#e2e8f0);">
              <div>
                <span style="font-size:15px;font-weight:700;color:var(--primary,#2563eb);">Order #${o.orderId}</span>
                <span style="font-size:13px;color:var(--text-3,#64748b);margin-left:10px;">📅 ${o.date || "Recent"}</span>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="background:#dcfce7;color:#166534;font-size:12px;font-weight:600;padding:4px 12px;border-radius:20px;display:inline-flex;align-items:center;gap:4px;">
                  ✓ Confirmed
                </span>
                <button class="btn btn-ghost delete-order-btn" data-id="${o.orderId}" title="Delete this order permanently" style="color:#ef4444;padding:4px 10px;font-size:13px;border-color:#fecaca;">
                  🗑 Delete
                </button>
              </div>
            </div>

            <!-- Body -->
            <div style="padding:18px;">
              ${
                o.shipping && o.shipping.address
                  ? `
                <div style="font-size:13px;color:var(--text-2,#475569);margin-bottom:14px;padding:8px 12px;background:var(--bg-soft,#f8fafc);border-radius:8px;">
                  📍 <b>Delivery To:</b> ${o.shipping.name || ""} (${o.shipping.mobile || ""}) — ${o.shipping.address} ${o.shipping.city ? ", " + o.shipping.city : ""}
                </div>
              `
                  : ""
              }

              <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px;">
                ${(o.items || [])
                  .map((it) => {
                    const p = window.App.findProduct(it.id || it.productId || it.name);
                    const img =
                      (p && p.images && p.images[0]) ||
                      it.image ||
                      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=120&h=120&fit=crop";
                    return `
                    <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:8px;border-bottom:1px solid var(--border-soft,#f1f5f9);">
                      <div style="display:flex;align-items:center;gap:12px;">
                        <img src="${img}" alt="${it.name}" style="width:48px;height:48px;border-radius:8px;object-fit:cover;border:1px solid var(--border,#e2e8f0);">
                        <div>
                          <div style="font-size:14px;font-weight:600;color:var(--text-1,#0f172a);">${it.name}</div>
                          <div style="font-size:12px;color:var(--text-3,#64748b);">Qty: ${it.qty || 1} • ${formatPrice(it.price || 0)} each</div>
                        </div>
                      </div>
                      <b style="font-size:14px;color:var(--text-1,#0f172a);">${formatPrice((it.price || 0) * (it.qty || 1))}</b>
                    </div>
                  `;
                  })
                  .join("")}
              </div>

              <!-- Footer -->
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;border-top:1px solid var(--border,#e2e8f0);padding-top:12px;gap:10px;">
                <div>
                  <span style="font-size:13px;color:var(--text-3,#64748b);">Payment Method:</span>
                  <span style="font-size:13px;font-weight:600;text-transform:uppercase;color:var(--text-1,#0f172a);margin-left:4px;">${o.payMethod || "UPI"}</span>
                  <div style="font-size:16px;font-weight:700;margin-top:2px;">
                    Total: <span style="color:var(--primary,#2563eb);">${formatPrice(o.total || 0)}</span>
                  </div>
                </div>

                <div style="display:flex;gap:8px;">
                  <button class="btn btn-ghost print-btn" onclick="window.print()" style="font-size:13px;padding:6px 14px;">🧾 Invoice</button>
                  <button class="btn btn-primary reorder-btn" data-items='${JSON.stringify(o.items || []).replace(/'/g, "&apos;")}' style="font-size:13px;padding:6px 14px;">🛒 Buy Again</button>
                </div>
              </div>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    `;

    // Wire events
    container.querySelectorAll(".delete-order-btn").forEach((btn) => {
      btn.onclick = () => deleteOrder(btn.dataset.id);
    });

    container.querySelectorAll(".reorder-btn").forEach((btn) => {
      btn.onclick = () => {
        try {
          const items = JSON.parse(btn.dataset.items);
          reorderItems(items);
        } catch (e) {}
      };
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
