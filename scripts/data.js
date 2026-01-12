// Mock catalog data with admin overrides & local persistence
window.AppData = (function () {
  const STORAGE_KEYS = {
    CUSTOM_PRODUCTS: "grace-custom-products-v1",
    PRODUCT_OVERRIDES: "grace-product-overrides-v1",
  };

  const categories = [
    {
      id: "grains-pulses",
      title: "Grains & Pulses",
      image: "assets/prod-rice.svg",
      blurb: "Premium rice, dals & millets",
    },
    {
      id: "flours",
      title: "Atta & Flour",
      image: "assets/prod-4.jpg",
      blurb: "Freshly milled for soft rotis",
    },
    {
      id: "oils",
      title: "Oils & Ghee",
      image: "assets/prod-oil.svg",
      blurb: "Cold-pressed & wood-pressed",
    },
    {
      id: "spices",
      title: "Masala & Spices",
      image: "assets/prod-tea.svg",
      blurb: "Signature South Indian flavours",
    },
    {
      id: "kitchen-essentials",
      title: "Kitchen Essentials",
      image: "assets/prod-bags.svg",
      blurb: "Sugar, salt & pantry must-haves",
    },
    {
      id: "fresh-produce",
      title: "Fresh Produce",
      image: "assets/cat-fruits.svg",
      blurb: "Farm-picked greens & fruits",
    },
    {
      id: "household",
      title: "Home Care",
      image: "assets/cat-household.svg",
      blurb: "Cleaning & storage",
    },
  ];

  const baseProducts = [
    {
      id: "gs101",
      title: "Thoothukudi Ponni Raw Rice",
      subtitle: "10 kg • Aged harvest",
      category: "grains-pulses",
      price: 899,
      mrp: 1049,
      rating: 4.8,
      image: "assets/prod-rice.svg",
      featured: true,
      tag: "top-deals",
      badges: ["Bestseller"],
      description:
        "Single-origin Ponni rice polished to perfection for soft, fluffy meals. Ideal for daily South Indian cooking.",
      packedOn: "48 hours before dispatch",
      bestBefore: "12 months",
      origin: "Thoothukudi, Tamil Nadu",
      stockStatus: "in-stock",
    },
    {
      id: "gs102",
      title: "Classic Idli Rice Premium",
      subtitle: "5 kg • Stone polished",
      category: "grains-pulses",
      price: 499,
      mrp: 549,
      rating: 4.7,
      image: "assets/prod-rice.svg",
      featured: true,
      badges: ["Soft & fluffy"],
      description:
        "Naturally aged idli rice for pillowy idlis and crisp dosas, cleaned and packed in food-grade bags.",
      packedOn: "Every 2 days",
      bestBefore: "10 months",
      origin: "Kancheepuram, Tamil Nadu",
      stockStatus: "in-stock",
    },
    {
      id: "gs103",
      title: "Stone-Ground Whole Wheat Atta",
      subtitle: "5 kg • Chakki fresh",
      category: "flours",
      price: 329,
      mrp: 379,
      rating: 4.6,
      image: "assets/prod-4.jpg",
      featured: true,
      tag: "top-deals",
      badges: ["Fresh mill"],
      description:
        "100% whole wheat grains milled in small batches for soft chapatis with rich aroma.",
      packedOn: "Same-day milling",
      bestBefore: "45 days",
      origin: "Coimbatore chakki mill",
      stockStatus: "in-stock",
    },
    {
      id: "gs104",
      title: "7-Grain Multimillet Atta",
      subtitle: "2 kg • Fibre rich",
      category: "flours",
      price: 259,
      mrp: 299,
      rating: 4.4,
      image: "assets/prod-4.jpg",
      featured: false,
      badges: ["High fibre"],
      description:
        "Blend of wheat, ragi, jowar, bajra, barley, oats, and flax for balanced nutrition.",
      packedOn: "Milled weekly",
      bestBefore: "60 days",
      origin: "Namakkal agro mill",
      stockStatus: "in-stock",
    },
    {
      id: "gs105",
      title: "Silky Maida Supreme",
      subtitle: "2 kg • Ultra fine",
      category: "flours",
      price: 179,
      mrp: 215,
      rating: 4.5,
      image: "assets/prod-4.jpg",
      featured: true,
      badges: ["Baker's pick"],
      description:
        "Refined wheat flour sifted five times for soft parottas, pastries, and bakery delights.",
      packedOn: "Every week",
      bestBefore: "90 days",
      origin: "Salem roller mill",
      stockStatus: "in-stock",
    },
    {
      id: "gs106",
      title: "Sprouted Ragi Flour",
      subtitle: "1 kg • Calcium rich",
      category: "flours",
      price: 189,
      mrp: 225,
      rating: 4.3,
      image: "assets/prod-4.jpg",
      featured: false,
      badges: ["Millet goodness"],
      description:
        "Sprouted finger millet dried at low temperatures to lock in nutrients and flavour.",
      packedOn: "72 hours before dispatch",
      bestBefore: "4 months",
      origin: "Erode millet collective",
      stockStatus: "in-stock",
    },
    {
      id: "gs107",
      title: "Premium Toor Dal",
      subtitle: "1 kg • Unpolished",
      category: "grains-pulses",
      price: 165,
      mrp: 195,
      rating: 4.6,
      image: "assets/prod-1.jpg",
      featured: true,
      tag: "top-deals",
      badges: ["Protein rich"],
      description:
        "Bold grain toor dal sourced from Karnataka farms, free from artificial polishes.",
      packedOn: "Weekly batches",
      bestBefore: "8 months",
      origin: "Raichur, Karnataka",
      stockStatus: "in-stock",
    },
    {
      id: "gs108",
      title: "Black Urad Dal Whole",
      subtitle: "1 kg • Slow roasted",
      category: "grains-pulses",
      price: 169,
      mrp: 199,
      rating: 4.2,
      image: "assets/prod-2.jpg",
      featured: false,
      badges: ["Idli batter essential"],
      description:
        "Sun-dried whole urad dal perfect for idli-dosa fermentation and crispy vadas.",
      packedOn: "Sun-dried weekly",
      bestBefore: "9 months",
      origin: "Villupuram farms",
      stockStatus: "in-stock",
    },
    {
      id: "gs109",
      title: "Cold-Pressed Gingelly Oil",
      subtitle: "1 L • Wood pressed",
      category: "oils",
      price: 329,
      mrp: 379,
      rating: 4.5,
      image: "assets/prod-oil.svg",
      featured: true,
      badges: ["Traditional"],
      description:
        "Sesame seeds crushed in mara chekku for authentic flavour ideal for sambar and pickles.",
      packedOn: "Pressed on order",
      bestBefore: "6 months",
      origin: "Madurai cold press",
      stockStatus: "in-stock",
    },
    {
      id: "gs110",
      title: "Groundnut Oil Family Pack",
      subtitle: "2 L • Filtered",
      category: "oils",
      price: 579,
      mrp: 649,
      rating: 4.4,
      image: "assets/prod-oil.svg",
      featured: false,
      tag: "fresh-finds",
      badges: ["Popular"],
      description:
        "Grade-A groundnuts wood-pressed and double filtered for everyday deep frying.",
      packedOn: "Pressed weekly",
      bestBefore: "6 months",
      origin: "Pollachi farmers co-op",
      stockStatus: "in-stock",
    },
    {
      id: "gs111",
      title: "A2 Cow Ghee",
      subtitle: "500 ml • Bilona method",
      category: "oils",
      price: 699,
      mrp: 749,
      rating: 4.7,
      image: "assets/prod-3.jpg",
      featured: true,
      tag: "top-deals",
      badges: ["Limited"],
      description:
        "Hand-churned ghee with rich aroma, made from grass-fed A2 cow milk curd.",
      packedOn: "Hand churned weekly",
      bestBefore: "9 months",
      origin: "Dindigul dairy",
      stockStatus: "in-stock",
    },
    {
      id: "gs112",
      title: "Filter Coffee Chicory Blend",
      subtitle: "500 g • 80:20 roast",
      category: "spices",
      price: 299,
      mrp: 345,
      rating: 4.6,
      image: "assets/prod-tea.svg",
      featured: false,
      badges: ["Signature roast"],
      description:
        "Medium-dark roast coffee with chicory for classic South Indian filter brews.",
      packedOn: "Roasted twice a week",
      bestBefore: "4 months",
      origin: "Chikmagalur estates",
      stockStatus: "in-stock",
    },
    {
      id: "gs113",
      title: "Organic Jaggery Powder",
      subtitle: "1 kg • Sulphur free",
      category: "kitchen-essentials",
      price: 145,
      mrp: 169,
      rating: 4.4,
      image: "assets/prod-5.jpg",
      featured: true,
      badges: ["Naturally sweet"],
      description:
        "Sun-dried cane jaggery powdered for easy mixing in sweets and beverages.",
      packedOn: "Fresh weekly",
      bestBefore: "6 months",
      origin: "Erode organic co-op",
      stockStatus: "in-stock",
    },
    {
      id: "gs114",
      title: "Premium Seedless Tamarind",
      subtitle: "500 g • Vacuum packed",
      category: "spices",
      price: 129,
      mrp: 149,
      rating: 4.3,
      image: "assets/prod-6.jpg",
      featured: false,
      badges: ["Kitchen staple"],
      description:
        "Naturally aged tamarind pulp, seedless and easy to dissolve for rasam, sambar, and chutneys.",
      packedOn: "Sealed weekly",
      bestBefore: "12 months",
      origin: "Andhra orchards",
      stockStatus: "in-stock",
    },
  ];
  function loadCustomProducts() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_PRODUCTS);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.warn("Unable to parse custom products", err);
      return [];
    }
  }

  function saveCustomProducts(list) {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_PRODUCTS, JSON.stringify(list));
  }

  function loadOverrides() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PRODUCT_OVERRIDES);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (err) {
      console.warn("Unable to parse product overrides", err);
      return {};
    }
  }

  function saveOverrides(map) {
    localStorage.setItem(STORAGE_KEYS.PRODUCT_OVERRIDES, JSON.stringify(map));
  }

  function broadcastCatalogChange() {
    document.dispatchEvent(
      new CustomEvent("catalog:change", { detail: { updatedAt: Date.now() } }),
    );
  }

  function normalizeProduct(product) {
    const normalized = { ...product };
    if (!normalized.id) {
      normalized.id = generateProductId();
    }
    normalized.source = normalized.source || "base";
    normalized.stockStatus = normalized.stockStatus || "in-stock";
    normalized.inStock = normalized.stockStatus !== "out-of-stock";
    if (normalized.badges && !Array.isArray(normalized.badges)) {
      normalized.badges = [normalized.badges];
    }
    return normalized;
  }

  function applyOverride(product, override) {
    const result = normalizeProduct(product);
    if (!override) return result;
    const clone = { ...result };
    const { offerLabel, badges, stockStatus, ...rest } = override;
    Object.assign(clone, rest);
    if (typeof stockStatus === "string") {
      clone.stockStatus = stockStatus;
    }
    if (offerLabel) {
      clone.offerLabel = offerLabel;
      const bag = Array.isArray(clone.badges) ? [...clone.badges] : [];
      if (!bag.includes(offerLabel)) bag.unshift(offerLabel);
      clone.badges = bag;
    }
    if (Array.isArray(badges)) {
      const bag = Array.isArray(clone.badges) ? [...clone.badges] : [];
      badges.forEach((label) => {
        if (!bag.includes(label)) bag.push(label);
      });
      clone.badges = bag;
    }
    clone.stockStatus = clone.stockStatus || "in-stock";
    clone.inStock = clone.stockStatus !== "out-of-stock";
    return clone;
  }

  function generateProductId() {
    return `gsc-${Date.now().toString(36)}${Math.floor(Math.random() * 9999)}`;
  }

  function getAllProducts() {
    const overrides = loadOverrides();
    const custom = loadCustomProducts().map((item) => ({
      ...item,
      source: "custom",
    }));
    const all = [
      ...baseProducts.map((item) => ({ ...item, source: "base" })),
      ...custom,
    ];
    return all.map((product) => applyOverride(product, overrides[product.id]));
  }

  function getProductById(id) {
    return getAllProducts().find((p) => p.id === id) || null;
  }

  function getFeaturedProducts(limit = 10) {
    return getAllProducts()
      .filter((p) => p.featured)
      .slice(0, limit);
  }

  function getProductsByCategory(categoryId) {
    return getAllProducts().filter((p) => p.category === categoryId);
  }

  function getProductsByTag(tagId) {
    return getAllProducts().filter((p) => p.tag === tagId);
  }

  function searchProducts(query) {
    const q = (query || "").trim().toLowerCase();
    if (!q) return getAllProducts();
    return getAllProducts().filter((p) => {
      return (
        (p.title || "").toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q)
      );
    });
  }

  function updateProductMeta(id, patch = {}) {
    if (!id) return null;
    const overrides = loadOverrides();
    const next = { ...overrides[id], ...patch };
    Object.keys(next).forEach((key) => {
      if (next[key] === undefined || next[key] === null || next[key] === "") {
        delete next[key];
      }
    });
    if (Object.keys(next).length) {
      overrides[id] = next;
    } else {
      delete overrides[id];
    }
    saveOverrides(overrides);
    broadcastCatalogChange();
    return getProductById(id);
  }

  function getProductMeta(id) {
    if (!id) return null;
    const overrides = loadOverrides();
    return overrides[id] || null;
  }

  function createProduct(payload) {
    const id = payload.id || generateProductId();
    const newProduct = normalizeProduct({
      id,
      title: payload.title?.trim() || "Untitled product",
      category: payload.category || categories[0].id,
      price: Number(payload.price) || 0,
      mrp: payload.mrp ? Number(payload.mrp) : undefined,
      description: payload.description || "",
      subtitle: payload.subtitle || "",
      image: payload.image || "assets/prod-1.jpg",
      tag: payload.tag || undefined,
      badges: payload.badges || [],
      featured: Boolean(payload.featured),
      stockStatus: payload.stockStatus || "in-stock",
      source: "custom",
    });
    const custom = loadCustomProducts();
    custom.unshift(newProduct);
    saveCustomProducts(custom);
    broadcastCatalogChange();
    return newProduct;
  }

  function deleteProduct(id) {
    if (!id) return;
    const custom = loadCustomProducts();
    const filtered = custom.filter((p) => p.id !== id);
    if (filtered.length !== custom.length) {
      saveCustomProducts(filtered);
    }
    const overrides = loadOverrides();
    if (overrides[id]) {
      delete overrides[id];
      saveOverrides(overrides);
    }
    broadcastCatalogChange();
  }

  function getCustomProducts() {
    return loadCustomProducts();
  }

  return {
    categories,
    get products() {
      return getAllProducts();
    },
    getCustomProducts,
    getProductMeta,
    getFeaturedProducts,
    getProductsByCategory,
    getProductsByTag,
    searchProducts,
    getProductById,
    createProduct,
    updateProductMeta,
    deleteProduct,
  };
})();
