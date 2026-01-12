// UI helpers for rendering cards
window.UI = (function () {
  function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  }

  function renderCategoryCard(category) {
    const a = document.createElement("a");
    a.href = `products.html?c=${encodeURIComponent(category.id)}`;
    a.className = "category-card";
    a.innerHTML = `
			<img src="${category.image}" alt="${category.title}">
			<div class="meta">
				<span>${category.title}</span>
				${category.blurb ? `<small>${category.blurb}</small>` : ""}
			</div>
		`;
    return a;
  }

  function renderProductCard(product) {
    const div = document.createElement("div");
    div.className = "product-card";
    const outOfStock =
      product.stockStatus === "out-of-stock" || product.inStock === false;
    const badge =
      Array.isArray(product.badges) && product.badges.length
        ? product.badges[0]
        : null;
    div.innerHTML = `
			<div class="thumb"><img src="${product.image}" alt="${product.title}" loading="lazy"></div>
			<div class="title">${product.title}</div>
			${product.subtitle ? `<div class="subtitle">${product.subtitle}</div>` : ""}
			${product.rating ? `<div class="product-rating"><span class="stars">★</span> ${product.rating}</div>` : ""}
			<div class="price">
				<strong>${formatCurrency(product.price)}</strong>
				${product.mrp ? `<span class="mrp">${formatCurrency(product.mrp)}</span>` : ""}
			</div>
			<div class="stock-indicator" data-stock="${product.stockStatus || "in-stock"}">
				${outOfStock ? "Out of stock" : "In stock"}
			</div>
			<div class="cta">
				<a class="btn" href="product.html?id=${encodeURIComponent(product.id)}">View</a>
				${(() => {
          const isAdmin = typeof Auth !== "undefined" && Auth.isAdmin();
          if (isAdmin) return "";
          const cartItems = Cart.list();
          const itemInCart = cartItems.find((i) => i.id === product.id);
          const buttonText = itemInCart ? `Add (${itemInCart.qty})` : "Add";
          return `<button class="btn btn-primary" data-add-to-cart="${product.id}" ${outOfStock ? "disabled" : ""}>${outOfStock ? "Notify" : buttonText}</button>`;
        })()}
			</div>
		`;
    if (badge) {
      const badgeEl = document.createElement("span");
      badgeEl.className = "badge";
      badgeEl.textContent = badge;
      div.appendChild(badgeEl);
    }

    // Add fade-in animation
    div.classList.add("fade-in");
    return div;
  }

  return {
    formatCurrency,
    renderCategoryCard,
    renderProductCard,
  };
})();
