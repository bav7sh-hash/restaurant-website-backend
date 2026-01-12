// App bootstrap and page-level wiring
(function() {
	const header = document.querySelector(".site-header");
	window.addEventListener("scroll", () => {
		if (!header) return;
		if (window.scrollY > 8) header.classList.add("is-scrolled");
		else header.classList.remove("is-scrolled");
	});
	const yearEl = document.getElementById("year");
	if (yearEl) yearEl.textContent = String(new Date().getFullYear());

	function syncAuth() {
		if (typeof Auth === "undefined") return;
		const session = Auth.getSession();
		const loginLink = document.querySelector("[data-auth-login]");
		const userPill = document.querySelector("[data-auth-user]");
		const nameEl = document.querySelector("[data-auth-name]");
		const logoutBtn = document.querySelector("[data-auth-logout]");
		const navMenu = document.getElementById("nav-menu");
		
		// Add/remove admin panel link
		if (navMenu && Auth.isAdmin()) {
			let adminLink = navMenu.querySelector('a[href="admin.html"]');
			if (!adminLink) {
				adminLink = document.createElement("li");
				adminLink.innerHTML = '<a href="admin.html">Admin Panel</a>';
				navMenu.appendChild(adminLink);
			}
		} else if (navMenu) {
			const adminLink = navMenu.querySelector('a[href="admin.html"]');
			if (adminLink && adminLink.parentElement) {
				adminLink.parentElement.remove();
			}
		}
		
		if (session) {
			if (loginLink) loginLink.style.display = "none";
			if (userPill) userPill.style.display = "inline-flex";
			if (nameEl) nameEl.textContent = session.displayName || "Member";
		} else {
			if (loginLink) loginLink.style.display = "inline-flex";
			if (userPill) userPill.style.display = "none";
		}
		if (logoutBtn) {
			logoutBtn.onclick = (ev) => {
				ev.preventDefault();
				Auth.logout();
			};
		}
	}

	if (typeof Auth !== "undefined") {
		Auth.onChange(() => {
			syncAuth();
			// Reload cart when user changes
			if (typeof Cart !== "undefined" && Cart.init) {
				Cart.init();
			}
		});
		syncAuth();
	}

	// Mobile nav toggle
	const toggle = document.querySelector(".nav-toggle");
	const menu = document.getElementById("nav-menu");
	if (toggle && menu) {
		toggle.addEventListener("click", () => {
			const expanded = toggle.getAttribute("aria-expanded") === "true";
			toggle.setAttribute("aria-expanded", String(!expanded));
			menu.style.display = expanded ? "" : "grid";
			if (!expanded) {
				menu.classList.add("nav-open");
			} else {
				menu.classList.remove("nav-open");
			}
		});
	}

	// Global search shortcut
	function goToSearch() {
		const searchInput = document.getElementById("global-search");
		if (!searchInput) return;
		const q = searchInput.value.trim();
		const url = new URL("products.html", location.href);
		if (q) url.searchParams.set("q", q);
		location.href = url.toString();
	}
	const searchInput = document.getElementById("global-search");
	const searchBtn = document.getElementById("global-search-btn");
	if (searchInput) {
		searchInput.addEventListener("keydown", (e) => {
			if (e.key === "Enter") {
				goToSearch();
			}
		});
	}
	if (searchBtn) {
		searchBtn.addEventListener("click", goToSearch);
	}

	// Home page bindings
	const categoryGrid = document.getElementById("category-grid");
	if (categoryGrid) {
		AppData.categories.forEach((c, idx) => {
			const card = UI.renderCategoryCard(c);
			card.classList.add("stagger-item");
			card.style.animationDelay = `${idx * 0.05}s`;
			categoryGrid.appendChild(card);
		});
	}
	const featuredGrid = document.getElementById("featured-grid");
	if (featuredGrid) {
		const deals = AppData.getProductsByTag ? AppData.getProductsByTag("top-deals") : [];
		const source = deals.length ? deals : AppData.getFeaturedProducts(10);
		source.forEach(p => featuredGrid.appendChild(UI.renderProductCard(p)));
		featuredGrid.addEventListener("click", (e) => {
			const target = e.target;
			if (target instanceof Element) {
				const addBtn = target.closest("[data-add-to-cart]");
				if (addBtn) {
					const id = addBtn.getAttribute("data-add-to-cart");
					if (id) Cart.add(id, 1);
				}
			}
		});
	}
})();


