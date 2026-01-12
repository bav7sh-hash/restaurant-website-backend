// Admin panel functionality
window.AdminPanel = (function () {
  const CONTENT_KEY = "grace-content-v1";
  const OFFERS_KEY = "grace-offers-v1";
  const ORDER_KEY = "grace-orders-v1";

  // ... (keep all the data handling functions: loadContent, saveContent, etc.)

  function loadContent() {
    try {
      const raw = localStorage.getItem(CONTENT_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveContent(content) {
    localStorage.setItem(CONTENT_KEY, JSON.stringify(content));
  }

  function loadOffers() {
    try {
      const raw = localStorage.getItem(OFFERS_KEY);
      return raw
        ? JSON.parse(raw)
        : { freeDeliveryThreshold: 799, deliveryFee: 39 };
    } catch {
      return { freeDeliveryThreshold: 799, deliveryFee: 39 };
    }
  }

  function saveOffers(offers) {
    localStorage.setItem(OFFERS_KEY, JSON.stringify(offers));
  }

  function loadOrders() {
    try {
      const raw = localStorage.getItem(ORDER_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveOrders(orders) {
    localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
  }

  function getMonthlyStats(orders) {
    const monthly = {};
    orders.forEach((order) => {
      const date = new Date(order.createdAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const monthName = date.toLocaleString("default", {
        month: "long",
        year: "numeric",
      });

      if (!monthly[monthKey]) {
        monthly[monthKey] = {
          name: monthName,
          orders: 0,
          revenue: 0,
          items: 0,
          statuses: {},
        };
      }

      monthly[monthKey].orders++;
      monthly[monthKey].revenue += order.total || 0;
      monthly[monthKey].items += order.items.reduce(
        (sum, item) => sum + item.qty,
        0,
      );
      const status = order.status || "Pending";
      monthly[monthKey].statuses[status] =
        (monthly[monthKey].statuses[status] || 0) + 1;
    });

    return Object.entries(monthly)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 12)
      .map(([key, data]) => ({ key, ...data }));
  }

  function getProductStats(orders) {
    const productStats = {};
    orders.forEach((order) => {
      order.items.forEach((item) => {
        if (!productStats[item.id]) {
          productStats[item.id] = {
            title: item.title,
            totalSold: 0,
            revenue: 0,
          };
        }
        productStats[item.id].totalSold += item.qty;
        // Calculate revenue from product price
        const product = AppData.getProductById(item.id);
        if (product) {
          productStats[item.id].revenue += (product.price || 0) * item.qty;
        }
      });
    });

    return Object.values(productStats)
      .sort((a, b) => b.totalSold - a.totalSold)
      .slice(0, 10);
  }

  function getAllCustomers() {
    const orders = loadOrders();
    const customers = {};
    orders.forEach((order) => {
      if (order.userEmail) {
        if (!customers[order.userEmail]) {
          customers[order.userEmail] = {
            email: order.userEmail,
            name: order.userName || "Customer",
            orders: 0,
            totalSpent: 0,
          };
        }
        customers[order.userEmail].orders++;
        customers[order.userEmail].totalSpent += order.total || 0;
      }
    });
    return Object.values(customers).sort((a, b) => b.totalSpent - a.totalSpent);
  }

  function renderProducts() {
    const list = document.getElementById("products-list");
    if (!list) return;
    const products = AppData.products;
    list.innerHTML = "";

    products.forEach((product) => {
      const row = document.createElement("div");
      row.className = "product-edit-row";
      row.innerHTML = `
					<div>
						<strong>${product.title}</strong>
						<div style="font-size: 12px; color: var(--muted); margin-top: 4px;">${product.subtitle || ""}</div>
					</div>
					<div>
						<label style="font-size: 12px; color: var(--muted);">Price</label>
						<input type="number" class="input-small" data-field="price" data-id="${product.id}" value="${product.price}" style="width: 100%;">
					</div>
					<div>
						<label style="font-size: 12px; color: var(--muted);">MRP</label>
						<input type="number" class="input-small" data-field="mrp" data-id="${product.id}" value="${product.mrp || ""}" style="width: 100%;">
					</div>
					<div style="display: flex; gap: 8px;">
						<button class="btn btn-small btn-primary" data-save-product="${product.id}">Save</button>
						<button class="btn btn-small" data-delete-product="${product.id}">Delete</button>
					</div>
				`;
      list.appendChild(row);
    });
  }

  function renderOrders() {
    const list = document.getElementById("orders-list");
    if (!list) return;
    const orders = loadOrders();
    list.innerHTML = "";

    if (!orders.length) {
      list.innerHTML = "<p style='color: var(--muted);'>No orders yet.</p>";
      return;
    }

    orders.forEach((order) => {
      const row = document.createElement("div");
      row.className = "order-row";
      const itemsText = order.items
        .map((i) => `${i.title} × ${i.qty}`)
        .join(", ");
      const date = new Date(order.createdAt);
      row.innerHTML = `
					<div>
						<strong>${order.id}</strong>
						<div style="font-size: 12px; color: var(--muted); margin-top: 4px;">${itemsText}</div>
						${order.userName ? `<div style="font-size: 11px; color: var(--primary); margin-top: 4px; font-weight: 600;">👤 ${order.userName}</div>` : ""}
						${order.userEmail ? `<div style="font-size: 11px; color: var(--muted);">${order.userEmail}</div>` : ""}
					</div>
					<div>
						<label style="font-size: 12px; color: var(--muted);">Total</label>
						<div>₹${order.total || 0}</div>
						<div style="font-size: 11px; color: var(--muted); margin-top: 4px;">${date.toLocaleDateString()}</div>
					</div>
					<div>
						<label style="font-size: 12px; color: var(--muted);">Status</label>
						<select class="input-small" data-order-status="${order.id}" style="width: 100%;">
							<option value="Pending" ${order.status === "Pending" ? "selected" : ""}>Pending</option>
							<option value="Confirmed" ${order.status === "Confirmed" ? "selected" : ""}>Confirmed</option>
							<option value="Processing" ${order.status === "Processing" ? "selected" : ""}>Processing</option>
							<option value="Shipped" ${order.status === "Shipped" ? "selected" : ""}>Shipped</option>
							<option value="Delivered" ${order.status === "Delivered" ? "selected" : ""}>Delivered</option>
							<option value="Cancelled" ${order.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
						</select>
					</div>
					<div>
						<label style="font-size: 12px; color: var(--muted);">Delivery</label>
						<div style="font-size: 12px;">${order.slot || "N/A"}</div>
						<div style="font-size: 11px; color: var(--muted); margin-top: 4px;">${order.method || "N/A"}</div>
					</div>
					<div>
						<button class="btn btn-small" data-delete-order="${order.id}">Delete</button>
					</div>
				`;
      list.appendChild(row);
    });
  }

  function renderOffers() {
    const offers = loadOffers();
    const offersPanel = document.getElementById("offers-panel");
    if (!offersPanel) return;

    offersPanel.innerHTML = `
            <h2>Offers & Deals</h2>
            <div class="card mb-4">
                <div class="card-body">
                    <h3 class="card-title">Global Offers</h3>
                    <div class="mb-3">
                        <label
                            for="free-delivery-threshold"
                            class="form-label"
                            >Free Delivery Threshold</label
                        >
                        <input
                            type="number"
                            class="form-control"
                            id="free-delivery-threshold"
                            placeholder="799"
                            value="${offers.freeDeliveryThreshold || 799}"
                        />
                    </div>
                    <div class="mb-3">
                        <label for="delivery-fee" class="form-label"
                            >Delivery Fee (below threshold)</label
                        >
                        <input
                            type="number"
                            class="form-control"
                            id="delivery-fee"
                            placeholder="39"
                            value="${offers.deliveryFee || 39}"
                        />
                    </div>
                    <button class="btn btn-primary" id="save-offers">
                        Save Offer Settings
                    </button>
                </div>
            </div>
            <div id="product-offers"></div>
        `;

    const list = document.getElementById("product-offers");
    if (!list) return;
    const products = AppData.products;
    list.innerHTML =
      "<h3 style='margin-bottom: 16px;'>Product-Specific Offers</h3>";

    products.forEach((product) => {
      const card = document.createElement("div");
      card.className = "admin-card";
      card.style.marginBottom = "12px";
      card.innerHTML = `
					<div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 12px; align-items: end;">
						<div>
							<strong>${product.title}</strong>
						</div>
						<label class="field" style="margin: 0;">
							<span style="font-size: 12px;">Offer Label</span>
							<input type="text" class="input-small" data-offer-label="${product.id}" value="${product.offerLabel || ""}" placeholder="e.g., 20% OFF">
						</label>
						<label class="field" style="margin: 0;">
							<span style="font-size: 12px;">Tag</span>
							<select class="input-small" data-offer-tag="${product.id}">
								<option value="">None</option>
								<option value="top-deals" ${product.tag === "top-deals" ? "selected" : ""}>Top Deals</option>
								<option value="fresh-finds" ${product.tag === "fresh-finds" ? "selected" : ""}>Fresh Finds</option>
							</select>
						</label>
						<button class="btn btn-small btn-primary" data-save-offer="${product.id}">Save</button>
					</div>
				`;
      list.appendChild(card);
    });
  }

  function renderContent() {
    const content = loadContent();
    const contentPanel = document.getElementById("content-panel");
    if (!contentPanel) return;

    contentPanel.innerHTML = `
        <h2>Website Content</h2>
        <div class="row">
            <div class="col-md-6 mb-4">
                <div class="card">
                    <div class="card-body">
                        <h3 class="card-title">Homepage Hero</h3>
                        <div class="mb-3">
                            <label
                                for="hero-heading"
                                class="form-label"
                                >Main Heading</label
                            >
                            <input
                                type="text"
                                class="form-control"
                                id="hero-heading"
                                placeholder="Grace Supermarket"
                                value="${content.heroHeading || "Grace Supermarket"}"
                            />
                        </div>
                        <div class="mb-3">
                            <label
                                for="hero-subheading"
                                class="form-label"
                                >Subheading</label
                            >
                            <textarea
                                class="form-control"
                                id="hero-subheading"
                                rows="3"
                                placeholder="Premium grains, freshly milled flours..."
                            >${content.heroSubheading || "Premium grains, freshly milled flours, and essential kitchen staples delivered to your doorstep."}</textarea
                            >
                        </div>
                        <button
                            class="btn btn-primary"
                            id="save-hero"
                        >
                            Save Hero Content
                        </button>
                    </div>
                </div>
            </div>
            <div class="col-md-6 mb-4">
                <div class="card">
                    <div class="card-body">
                        <h3 class="card-title">Promo Bar</h3>
                        <div class="mb-3">
                            <label
                                for="promo-message"
                                class="form-label"
                                >Promo Message</label
                            >
                            <input
                                type="text"
                                class="form-control"
                                id="promo-message"
                                placeholder="Free delivery on orders above ₹799"
                                value="${content.promoMessage || "Free delivery on orders above ₹799 • Express delivery available"}"
                            />
                        </div>
                        <button
                            class="btn btn-primary"
                            id="save-promo"
                        >
                            Save Promo
                        </button>
                    </div>
                </div>
            </div>
            <div class="col-md-6 mb-4">
                <div class="card">
                    <div class="card-body">
                        <h3 class="card-title">Footer Copyright</h3>
                        <div class="mb-3">
                            <label
                                for="copyright-text"
                                class="form-label"
                                >Copyright Text</label
                            >
                            <input
                                type="text"
                                class="form-control"
                                id="copyright-text"
                                placeholder="Grace Supermarket"
                                value="${content.copyrightText || "Grace Supermarket"}"
                            />
                        </div>
                        <button
                            class="btn btn-primary"
                            id="save-copyright"
                        >
                            Save Copyright
                        </button>
                    </div>
                </div>
            </div>
        </div>
        `;
  }

  function renderSettings() {
    const settingsPanel = document.getElementById("settings-panel");
    if (!settingsPanel) return;
    const content = loadContent();

    settingsPanel.innerHTML = `
            <h2>Admin Settings</h2>
            <div class="card border-danger mb-4">
                <div class="card-body">
                    <h3 class="card-title text-danger">
                        ⚠️ Reset All User Data
                    </h3>
                    <p class="text-muted mb-3">
                        This will permanently delete all customer
                        accounts, orders, and cart data. This action
                        cannot be undone.
                    </p>
                    <button class="btn btn-danger" id="reset-all-data">
                        ⚠️ Reset All User Data
                    </button>
                </div>
            </div>
            <div class="card">
                <div class="card-body">
                    <h3 class="card-title">Store Information</h3>
                    <div class="mb-3">
                        <label for="store-name" class="form-label"
                            >Store Name</label
                        >
                        <input
                            type="text"
                            class="form-control"
                            id="store-name"
                            placeholder="Grace Supermarket"
                            value="${content.storeName || "Grace Supermarket"}"
                        />
                    </div>
                    <div class="mb-3">
                        <label for="store-tagline" class="form-label"
                            >Store Tagline</label
                        >
                        <input
                            type="text"
                            class="form-control"
                            id="store-tagline"
                            placeholder="Premium groceries delivered with care"
                            value="${content.storeTagline || "Premium groceries delivered with care"}"
                        />
                    </div>
                    <button
                        class="btn btn-primary"
                        id="save-store-info"
                    >
                        Save Store Info
                    </button>
                </div>
            </div>
        `;
  }

  function initNavigation() {
    const grid = document.querySelector(".admin-grid");
    const panels = document.querySelector("#admin-panels");

    grid.addEventListener("click", (e) => {
      if (e.target.matches(".btn")) {
        e.preventDefault();
        const targetPanelId =
          e.target.getAttribute("href").substring(1) + "-panel";

        // Hide grid and show panels container
        grid.style.display = "none";
        panels.style.display = "block";

        // Hide all panels
        Array.from(panels.children).forEach((panel) => {
          panel.style.display = "none";
        });

        // Show target panel
        const targetPanel = document.getElementById(targetPanelId);
        if (targetPanel) {
          targetPanel.style.display = "block";

          // Add a back button
          const backButton = document.createElement("button");
          backButton.className = "btn btn-outline";
          backButton.textContent = "← Back to Admin Home";
          backButton.style.marginBottom = "24px";
          backButton.addEventListener("click", () => {
            panels.style.display = "none";
            grid.style.display = "grid";
            backButton.remove();
          });
          targetPanel.insertAdjacentElement("afterbegin", backButton);

          // Refresh panel content
          const panelType = targetPanelId.split("-")[0];
          if (panelType === "products") renderProducts();
          if (panelType === "orders") renderOrders();
          if (panelType === "offers") renderOffers();
          if (panelType === "content") renderContent();
          if (panelType === "settings") renderSettings();
        }
      }
    });
  }

  function initEventHandlers() {
    const modal = document.getElementById("add-product-modal");
    const addProductBtn = document.getElementById("add-product-btn");
    const cancelBtn = document.getElementById("cancel-add-product");
    const closeBtn = document.querySelector(".close-btn");

    addProductBtn?.addEventListener("click", () => {
      modal.style.display = "block";
      // Populate categories
      const select = document.getElementById("new-product-category");
      select.innerHTML = "";
      AppData.categories.forEach((cat) => {
        const opt = document.createElement("option");
        opt.value = cat.id;
        opt.textContent = cat.title;
        select.appendChild(opt);
      });
    });

    cancelBtn?.addEventListener("click", () => {
      modal.style.display = "none";
      document.getElementById("add-product-form").reset();
    });

    closeBtn?.addEventListener("click", () => {
      modal.style.display = "none";
      document.getElementById("add-product-form").reset();
    });

    window.addEventListener("click", (e) => {
      if (e.target == modal) {
        modal.style.display = "none";
        document.getElementById("add-product-form").reset();
      }
    });

    document
      .getElementById("add-product-form")
      ?.addEventListener("submit", (e) => {
        e.preventDefault();
        const product = {
          title: document.getElementById("new-product-title").value,
          subtitle: document.getElementById("new-product-subtitle").value,
          category: document.getElementById("new-product-category").value,
          price: Number(document.getElementById("new-product-price").value),
          mrp: document.getElementById("new-product-mrp").value
            ? Number(document.getElementById("new-product-mrp").value)
            : undefined,
          description: document.getElementById("new-product-description").value,
          image:
            document.getElementById("new-product-image").value ||
            "assets/prod-1.jpg",
          stockStatus: document.getElementById("new-product-stock").value,
        };
        AppData.createProduct(product);
        alert("Product added successfully!");
        modal.style.display = "none";
        document.getElementById("add-product-form").reset();
        renderProducts();
      });

    // Save product price/mrp
    document.addEventListener("click", (e) => {
      if (e.target.matches("[data-save-product]")) {
        const id = e.target.dataset.saveProduct;
        const row = e.target.closest(".product-edit-row");
        const priceInput = row.querySelector("[data-field='price']");
        const mrpInput = row.querySelector("[data-field='mrp']");
        const price = Number(priceInput.value) || 0;
        const mrp = mrpInput.value ? Number(mrpInput.value) : undefined;

        AppData.updateProductMeta(id, { price, mrp });
        alert("Product updated successfully!");
        renderProducts();
      }

      if (e.target.matches("[data-delete-product]")) {
        const id = e.target.dataset.deleteProduct;
        if (confirm("Are you sure you want to delete this product?")) {
          AppData.deleteProduct(id);
          alert("Product deleted!");
          renderProducts();
        }
      }

      if (e.target.matches("[data-save-offer]")) {
        const id = e.target.dataset.saveOffer;
        const card = e.target.closest(".admin-card");
        const labelInput = card.querySelector(`[data-offer-label="${id}"]`);
        const tagSelect = card.querySelector(`[data-offer-tag="${id}"]`);

        AppData.updateProductMeta(id, {
          offerLabel: labelInput.value.trim() || undefined,
          tag: tagSelect.value || undefined,
        });
        alert("Offer updated!");
        renderOffers();
      }

      if (e.target.matches("[data-delete-order]")) {
        const id = e.target.dataset.deleteOrder;
        if (confirm("Are you sure you want to delete this order?")) {
          const orders = loadOrders();
          const filtered = orders.filter((o) => o.id !== id);
          saveOrders(filtered);
          renderOrders();
        }
      }
    });

    // Update order status
    document.addEventListener("change", (e) => {
      if (e.target.matches("[data-order-status]")) {
        const orderId = e.target.dataset.orderStatus;
        const status = e.target.value;
        const orders = loadOrders();
        const order = orders.find((o) => o.id === orderId);
        if (order) {
          order.status = status;
          saveOrders(orders);
          alert("Order status updated!");
        }
      }
    });

    // Save offers
    document.addEventListener("click", (e) => {
      if (e.target.id === "save-offers") {
        const threshold =
          Number(document.getElementById("free-delivery-threshold").value) ||
          799;
        const fee = Number(document.getElementById("delivery-fee").value) || 39;
        saveOffers({ freeDeliveryThreshold: threshold, deliveryFee: fee });
        alert("Offer settings saved!");
      }
    });

    // Save content
    document.addEventListener("click", (e) => {
      if (e.target.id === "save-hero") {
        const content = loadContent();
        content.heroHeading = document.getElementById("hero-heading").value;
        content.heroSubheading =
          document.getElementById("hero-subheading").value;
        saveContent(content);
        alert("Hero content saved! Refresh the homepage to see changes.");
      }
      if (e.target.id === "save-promo") {
        const content = loadContent();
        content.promoMessage = document.getElementById("promo-message").value;
        saveContent(content);
        alert("Promo message saved! Refresh the homepage to see changes.");
      }
      if (e.target.id === "save-copyright") {
        const content = loadContent();
        content.copyrightText = document.getElementById("copyright-text").value;
        saveContent(content);
        alert("Copyright text saved! Refresh pages to see changes.");
      }
      if (e.target.id === "save-store-info") {
        const content = loadContent();
        content.storeName = document.getElementById("store-name").value;
        content.storeTagline = document.getElementById("store-tagline").value;
        saveContent(content);
        alert("Store info saved!");
      }
    });

    // Reset button handler
    document.addEventListener("click", (e) => {
      if (e.target.id === "reset-all-data") {
        resetAllUserData();
      }
    });
  }

  function resetAllUserData() {
    if (
      !confirm(
        "⚠️ WARNING: This will permanently delete ALL customer accounts, orders, and cart data. This action CANNOT be undone.\n\nAre you absolutely sure you want to proceed?",
      )
    ) {
      return;
    }

    if (
      !confirm(
        "This is your final warning. All user data will be permanently deleted. Continue?",
      )
    ) {
      return;
    }

    try {
      // Clear all customer accounts
      localStorage.removeItem("grace-customer-accounts-v1");

      // Clear all orders
      localStorage.removeItem("grace-orders-v1");

      // Clear all cart data (all user carts)
      const keys = Object.keys(localStorage);
      keys.forEach((key) => {
        if (key.startsWith("grace-cart-")) {
          localStorage.removeItem(key);
        }
      });

      // Clear sessions (except admin)
      const session = Auth.getSession();
      if (session && session.role === "customer") {
        Auth.logout();
      }

      // Show success message
      if (typeof Toast !== "undefined") {
        Toast.success("All user data has been reset successfully!");
      } else {
        alert("All user data has been reset successfully!");
      }

      // Refresh the admin panel
      setTimeout(() => {
        renderOrders();
        renderProducts();
      }, 500);
    } catch (err) {
      console.error("Error resetting user data:", err);
      if (typeof Toast !== "undefined") {
        Toast.error("Failed to reset user data. Please try again.");
      } else {
        alert("Failed to reset user data. Please try again.");
      }
    }
  }

  function init() {
    if (!Auth.isAdmin()) {
      location.href = "login.html?redirect=admin.html";
      return;
    }
    initNavigation();
    initEventHandlers();
  }

  return { init };
})();

document.addEventListener("DOMContentLoaded", () => {
  if (typeof AdminPanel !== "undefined") {
    AdminPanel.init();
  }
});
