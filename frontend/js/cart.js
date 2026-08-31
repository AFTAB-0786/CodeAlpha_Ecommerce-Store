(function () {
  const KEY = "shopverse_cart";
  let items = load();
  const listeners = [];

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY)) || [];
      return Array.isArray(raw)
        ? raw.filter((it) => it && it.id && it.id !== "undefined" && it.id !== "null")
        : [];
    } catch (e) {
      return [];
    }
  }

  function save() {
    items = items.filter((it) => it && it.id && it.id !== "undefined" && it.id !== "null");
    localStorage.setItem(KEY, JSON.stringify(items));
    emit();
  }

  function emit() {
    listeners.forEach((fn) => fn(getSummary()));
  }

  function subscribe(fn) {
    listeners.push(fn);
    fn(getSummary());
  }

  function getItems() {
    return items
      .map((it) => {
        const product = window.App.findProduct(it.id);
        return product ? { id: String(it.id), qty: Number(it.qty) || 1, product } : null;
      })
      .filter(Boolean);
  }

  function getSummary() {
    let count = 0, mrp = 0, total = 0;
    items.forEach((it) => {
      const p = window.App.findProduct(it.id);
      const q = Number(it.qty) || 1;
      if (p) {
        count += q;
        mrp += (p.mrp || p.price) * q;
        total += p.price * q;
      }
    });
    return { count, mrp, total, discount: mrp - total, items: items.length };
  }

  function add(id, qty = 1) {
    if (!id || id === "undefined" || id === "null") return null;
    const sid = String(id).trim();
    const p = window.App.findProduct(sid);
    const ex = items.find((i) => String(i.id) === sid);
    const addQty = Number(qty) || 1;
    if (ex) {
      ex.qty = Math.min(10, (Number(ex.qty) || 1) + addQty);
    } else {
      items.push({ id: sid, qty: Math.min(10, addQty) });
    }
    save();
    return p || { id: sid, name: "Product", price: 0, mrp: 0, images: [] };
  }

  function remove(id) {
    const sid = String(id).trim();
    items = items.filter((i) => String(i.id) !== sid);
    save();
  }

  function setQty(id, qty) {
    const sid = String(id).trim();
    const ex = items.find((i) => String(i.id) === sid);
    if (!ex) return;
    ex.qty = Math.max(1, Math.min(10, Number(qty) || 1));
    save();
  }

  function clear() {
    items = [];
    save();
  }

  function has(id) {
    return items.some((i) => i.id === id);
  }

  const COUPONS = [
    { code: "SAVE10", type: "percent", value: 10, min: 999, label: "10% off up to ₹2000" },
    { code: "FESTIVE200", type: "flat", value: 200, min: 1999, label: "₹200 off on ₹1999+" },
    { code: "WELCOME50", type: "flat", value: 50, min: 499, label: "₹50 off on first order" },
  ];
  function getCoupon(code) {
    return COUPONS.find((c) => c.code.toUpperCase() === (code || "").trim().toUpperCase()) || null;
  }
  function applyCoupon(code, subtotal) {
    const c = getCoupon(code);
    if (!c) return { ok: false, message: "Invalid coupon code" };
    if (subtotal < c.min) return { ok: false, message: `Add items worth ${window.App.formatPrice(c.min)} to use this coupon` };
    const val = c.type === "percent" ? Math.min((subtotal * c.value) / 100, 2000) : c.value;
    return { ok: true, message: `Coupon ${c.code} applied 🎉`, value: Math.round(val), coupon: c };
  }

  window.App = window.App || {};
  window.App.Cart = {
    add, remove, setQty, clear, has,
    getItems, getSummary, subscribe,
    COUPONS, getCoupon, applyCoupon,
  };
})();
