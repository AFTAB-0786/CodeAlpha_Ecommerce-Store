(function () {
  const { formatPrice, discountOf, ratingStars } = window.App;
  const { toast } = window.ShopUI;

  function cardHTML(p) {
    const off = discountOf(p);
    const liked = window.App.Favorites.isFav(p.id);
    return `
      <article class="product-card">
        <div class="pc-media">
          <button class="pc-wish ${liked ? "wished" : ""}" data-wish="${p.id}" title="Remove from wishlist">${liked ? "♥" : "♡"}</button>
          <a href="product.html?id=${p.id}"><img src="${p.images[0]}" alt="${p.name}" loading="lazy"></a>
        </div>
        <div class="pc-body">
          <div class="pc-brand">${p.brand}</div>
          <a class="pc-name" href="product.html?id=${p.id}">${p.name}</a>
          <div class="pc-rating">
            <span class="rating-chip">${p.rating}</span>
            <span class="stars">${ratingStars(p.rating)}</span>
          </div>
          <div class="pc-price-row">
            <span class="pc-price">${formatPrice(p.price)}</span>
            <span class="pc-mrp">${formatPrice(p.mrp)}</span>
            <span class="pc-off">${off}% off</span>
          </div>
          <div class="pc-actions" style="display:flex;gap:8px;">
            <button class="btn btn-primary" data-add="${p.id}" style="flex:1;">🛒 Add to Cart</button>
            <button class="btn btn-buy" data-buy="${p.id}" style="flex:1;">Buy Now</button>
          </div>
        </div>
      </article>
    `;
  }

  async function render() {
    await window.App.getProducts();
    const grid = document.getElementById("liked-grid");
    const count = document.getElementById("liked-count");
    if (!grid) return;
    const items = window.App.Favorites.getFavs();

    if (count) count.textContent = items.length + " item(s)";

    if (!items.length) {
      grid.innerHTML = `
        <div class="cart-empty" style="grid-column:1/-1">
          <span class="de-ico">♥</span>
          <h3>No liked items yet</h3>
          <p>Tap the ♥ on any product to save it here.</p>
          <a class="btn btn-primary" href="../index.html">Start Shopping</a>
        </div>
      `;
      return;
    }

    grid.innerHTML = items.map(cardHTML).join("");

    grid.querySelectorAll("[data-wish]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.App.Favorites.toggleFav(btn.dataset.wish);
        toast("Removed from wishlist", "info");
        render();
      });
    });
    grid.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const p = window.App.Cart.add(btn.dataset.add);
        if (p) { toast(`Added "${p.name.slice(0, 30)}" to cart`); window.ShopUI.openCart(); }
      });
    });
    grid.querySelectorAll("[data-buy]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.App.Cart.add(btn.dataset.buy);
        window.location.href = "checkout.html";
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
