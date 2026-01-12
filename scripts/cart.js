// Simple cart with localStorage persistence - user-specific
window.Cart = (function () {
  const BASE_KEY = "grace-cart";
  let state = [];

  function getStorageKey() {
    if (typeof Auth === "undefined") return `${BASE_KEY}-guest`;
    const session = Auth.getSession();
    if (!session) return `${BASE_KEY}-guest`;
    if (session.role === "admin") return `${BASE_KEY}-admin`;
    return `${BASE_KEY}-${session.email || "guest"}`;
  }

  function load() {
    try {
      const key = getStorageKey();
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
      return [];
    }
  }
  function save() {
    const key = getStorageKey();
    localStorage.setItem(key, JSON.stringify(state));
    updateCartCount();
  }

  function init() {
    state = load();
    updateCartCount();
  }
  function updateCartCount() {
    const count = state.reduce((sum, item) => sum + item.qty, 0);
    document
      .querySelectorAll("[data-cart-count]")
      .forEach((el) => (el.textContent = String(count)));
  }
  function add(productId, qty = 1) {
    // Silently prevent admin from adding items to cart
    if (typeof Auth !== "undefined" && Auth.isAdmin()) {
      return;
    }
    const product = AppData.getProductById
      ? AppData.getProductById(productId)
      : null;
    if (
      product &&
      (product.stockStatus === "out-of-stock" || product.inStock === false)
    ) {
      alert("This item is currently out of stock. Please check back soon.");
      return;
    }
    const found = state.find((i) => i.id === productId);
    if (found) found.qty += qty;
    else state.push({ id: productId, qty });
    save();

    const btn = document.querySelector(`[data-add-to-cart="${productId}"]`);
    if (btn) {
      const itemInCart = state.find((i) => i.id === productId);
      if (itemInCart) {
        btn.innerHTML = `Add (${itemInCart.qty})`;
      }
    }
  }
  function remove(productId) {
    state = state.filter((i) => i.id !== productId);
    save();
  }
  function setQty(productId, qty) {
    const found = state.find((i) => i.id === productId);
    if (!found) return;
    found.qty = Math.max(1, qty);
    save();
  }
  function clear() {
    state = [];
    save();
  }
  function list() {
    return state.slice();
  }
  function getDetailedItems() {
    return state.map((item) => {
      const product = AppData.getProductById(item.id);
      return { ...item, product, lineTotal: (product?.price || 0) * item.qty };
    });
  }

  // Init on load and auth changes
  document.addEventListener("DOMContentLoaded", () => {
    init();
    if (typeof Auth !== "undefined") {
      Auth.onChange(() => {
        state = load();
        updateCartCount();
      });
    }
  });

  return {
    add,
    remove,
    setQty,
    clear,
    list,
    getDetailedItems,
    updateCartCount,
    init,
  };
})();
