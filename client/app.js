const state = {
  products: [],
  categories: [],
  orders: [],
  customers: [],
  overview: null,
  cart: loadCart(),
  route: window.location.pathname,
  filters: {
    category: "All Types",
    search: "",
    sort: "featured"
  },
  orderSearch: "",
  customerSearch: "",
  editingProductId: null,
  loading: true
};

const app = document.querySelector("#app");
const toast = document.querySelector("#toast");
let toastTimer = null;
let inputTimer = null;

const icons = {
  cube: () => `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m21 8-9-5-9 5 9 5 9-5Z"></path>
      <path d="M3 8v8l9 5 9-5V8"></path>
      <path d="M12 13v8"></path>
      <path d="m7.5 5.5 9 5"></path>
    </svg>`,
  cart: () => `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="8" cy="21" r="1"></circle>
      <circle cx="19" cy="21" r="1"></circle>
      <path d="M2.5 3h2l2.2 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L21 7H6"></path>
    </svg>`,
  shield: () => `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"></path>
    </svg>`,
  search: () => `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7"></circle>
      <path d="m20 20-3.5-3.5"></path>
    </svg>`,
  arrow: () => `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M5 12h14"></path>
      <path d="m13 6 6 6-6 6"></path>
    </svg>`,
  database: () => `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="5" rx="8" ry="3"></ellipse>
      <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"></path>
      <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"></path>
    </svg>`,
  filter: () => `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M22 3H2l8 9.4V19l4 2v-8.6L22 3Z"></path>
    </svg>`,
  trash: () => `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 6h18"></path>
      <path d="M8 6V4h8v2"></path>
      <path d="m19 6-1 14H6L5 6"></path>
    </svg>`,
  plus: () => `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 5v14"></path>
      <path d="M5 12h14"></path>
    </svg>`,
  minus: () => `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M5 12h14"></path>
    </svg>`,
  grid: () => `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7"></rect>
      <rect x="14" y="3" width="7" height="7"></rect>
      <rect x="14" y="14" width="7" height="7"></rect>
      <rect x="3" y="14" width="7" height="7"></rect>
    </svg>`,
  user: () => `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M20 21a8 8 0 0 0-16 0"></path>
      <circle cx="12" cy="8" r="4"></circle>
    </svg>`,
  star: () => `
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"></path>
    </svg>`
};

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function text(value, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function toNumber(value, fallback = 0) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function formatMoney(value) {
  return `$${toNumber(value).toFixed(2)}`;
}

function normalizeProduct(product) {
  if (!product || typeof product !== "object") return null;
  const name = text(product.name);
  if (!name) return null;
  return {
    id: text(product.id),
    name,
    category: text(product.category, "Uncategorized"),
    description: text(product.description, "No description available."),
    price: toNumber(product.price),
    stock: Math.max(0, Number.parseInt(product.stock, 10) || 0),
    status: text(product.status, "IN STOCK")
  };
}

function normalizeOrder(order) {
  if (!order || typeof order !== "object") return null;
  const items = asArray(order.items)
    .map((item) => ({
      productId: text(item?.productId),
      name: text(item?.name, "Unknown asset"),
      quantity: Math.max(1, Number.parseInt(item?.quantity, 10) || 1),
      price: toNumber(item?.price)
    }))
    .filter((item) => item.productId);

  return {
    id: text(order.id),
    customerName: text(order.customerName, "Unknown entity"),
    customerEmail: text(order.customerEmail),
    phone: text(order.phone),
    address: text(order.address),
    status: text(order.status, "PENDING").toUpperCase(),
    createdAt: text(order.createdAt),
    total: toNumber(order.total),
    items
  };
}

function normalizeCustomer(customer) {
  if (!customer || typeof customer !== "object") return null;
  return {
    id: text(customer.id),
    name: text(customer.name, "Unknown entity"),
    email: text(customer.email),
    phone: text(customer.phone),
    address: text(customer.address),
    status: text(customer.status, "STANDARD").toUpperCase()
  };
}

function loadCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem("nexus-cart") || "[]");
    return asArray(parsed)
      .map((item) => ({
        productId: text(item?.productId),
        quantity: Math.max(1, Number.parseInt(item?.quantity, 10) || 1)
      }))
      .filter((item) => item.productId);
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem("nexus-cart", JSON.stringify(state.cart));
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || "Request failed.");
  }
  return payload;
}

async function loadData() {
  state.loading = true;
  render();
  try {
    const [categories, products, orders, customers, overview] = await Promise.all([
      api("/api/categories"),
      api("/api/products"),
      api("/api/orders"),
      api("/api/customers"),
      api("/api/admin/overview")
    ]);
    state.categories = asArray(categories.categories);
    state.products = asArray(products.products).map(normalizeProduct).filter(Boolean);
    state.orders = asArray(orders.orders).map(normalizeOrder).filter(Boolean);
    state.customers = asArray(customers.customers).map(normalizeCustomer).filter(Boolean);
    state.overview = overview || null;
  } catch (error) {
    notify(error.message, true);
  } finally {
    state.loading = false;
    render();
  }
}

function notify(message, isError = false) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.style.borderColor = isError ? "rgba(255, 77, 95, 0.55)" : "rgba(139, 72, 255, 0.45)";
  toast.classList.add("visible");
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2800);
}

function navigate(route) {
  if (state.route === route) return;
  state.route = route;
  window.history.pushState({}, "", route);
  render();
}

function cartCount() {
  return state.cart.reduce((sum, item) => sum + item.quantity, 0);
}

function productById(productId) {
  return asArray(state.products).find((product) => product.id === productId) || null;
}

function cartItems() {
  return state.cart
    .map((item) => {
      const product = productById(item.productId);
      if (!product) return null;
      return {
        ...product,
        quantity: item.quantity,
        lineTotal: item.quantity * product.price
      };
    })
    .filter(Boolean);
}

function cartTotal() {
  return cartItems().reduce((sum, item) => sum + item.lineTotal, 0);
}

function addToCart(productId) {
  const product = productById(productId);
  if (!product) return notify("Product is unavailable.", true);
  if (product.stock <= 0) return notify(`${product.name} is out of stock.`, true);
  const existing = state.cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity = Math.min(existing.quantity + 1, product.stock);
  } else {
    state.cart.push({ productId, quantity: 1 });
  }
  saveCart();
  render();
  notify(`${product.name} queued for checkout.`);
}

function updateQuantity(productId, delta) {
  const product = productById(productId);
  const entry = state.cart.find((item) => item.productId === productId);
  if (!entry || !product) return;
  entry.quantity = Math.max(1, Math.min(product.stock, entry.quantity + delta));
  saveCart();
  render();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.productId !== productId);
  saveCart();
  render();
}

function clearCart() {
  state.cart = [];
  saveCart();
  render();
}

function header() {
  const route = state.route;
  const active = (target) => (route === target || route.startsWith(`${target}/`) ? "active" : "");
  return `
    <header class="topbar">
      <button class="brand link-button" data-action="navigate" data-route="/" aria-label="Go to dashboard">
        <span class="brand-mark">${icons.cube()}</span>
        <span>NEXUS</span>
      </button>
      <nav class="nav" aria-label="Primary">
        <button class="${active("/products")}" data-action="navigate" data-route="/products">Products</button>
        <button class="${active("/orders")}" data-action="navigate" data-route="/orders">Orders</button>
        <button class="${active("/admin")}" data-action="navigate" data-route="/admin/customers">${icons.shield()} Admin</button>
      </nav>
      <button class="cart-button" data-action="navigate" data-route="/cart" aria-label="Open cart">
        ${icons.cart()}
        <span class="cart-badge">${cartCount()}</span>
      </button>
    </header>
  `;
}

function render() {
  if (!app) return;
  app.innerHTML = `<div class="shell">${header()}${routeView()}</div>`;
}

function routeView() {
  if (state.loading) {
    return `<main class="page"><div class="empty-state">Booting NEXUS commerce system...</div></main>`;
  }
  if (state.route === "/") return homeView();
  if (state.route === "/products") return productsView();
  if (state.route === "/cart" || state.route === "/checkout") return cartView();
  if (state.route === "/orders") return ordersView();
  if (state.route.startsWith("/admin")) return adminLayout();
  return notFoundView();
}

function homeView() {
  return `
    <main class="page hero">
      <section class="hero-panel">
        <div class="hero-copy">
          <span class="system-pill">${icons.plus()} NEXUS Core System v2.0 Online</span>
          <h1>
            High-Velocity
            <span class="hero-gradient">Commerce Operations</span>
          </h1>
          <p>Advanced inventory routing and sales command center. Monitor stock levels, track performance metrics, and execute transactions at light speed.</p>
          <div class="hero-actions">
            <button class="button primary" data-action="navigate" data-route="/products">Enter Storefront ${icons.arrow()}</button>
            <button class="button ghost" data-action="navigate" data-route="/admin/customers">Access Command ${icons.database()}</button>
          </div>
        </div>
      </section>
    </main>
  `;
}

function productsView() {
  const categories = ["All Types", ...asArray(state.categories).map((category) => text(category.name)).filter(Boolean)];
  const products = filteredProducts();
  return `
    <main class="page">
      <section class="page-heading">
        <div>
          <div class="eyebrow">${icons.cube()} INVENTORY ACCESS</div>
          <h1>Product Database</h1>
          <p>Browse and search available inventory assets.</p>
        </div>
      </section>
      <section class="toolbar">
        <label class="searchbox">
          ${icons.search()}
          <input class="input with-icon" data-action="product-search" value="${escapeHtml(state.filters.search)}" placeholder="Query product name or description..." />
        </label>
        <div class="segmented" aria-label="Category filters">
          ${icons.filter()}
          ${categories
            .map(
              (category) => `
                <button class="segment ${state.filters.category === category ? "active" : ""}" data-action="set-category" data-category="${escapeHtml(category)}">
                  ${escapeHtml(category)}
                </button>`
            )
            .join("")}
        </div>
      </section>
      ${
        products.length
          ? `<section class="product-grid">${products.map(productCard).join("")}</section>`
          : `<div class="empty-state">No inventory assets match the current query.</div>`
      }
    </main>
  `;
}

function filteredProducts() {
  const query = state.filters.search.toLowerCase();
  return asArray(state.products).filter((product) => {
    const matchesCategory = state.filters.category === "All Types" || product.category === state.filters.category;
    const matchesSearch = !query || `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });
}

function productCard(product) {
  return `
    <article class="product-card">
      <div class="product-visual">${icons.cube()}</div>
      <div>
        <div class="product-category">${escapeHtml(product.category)}</div>
        <h2>${escapeHtml(product.name)}</h2>
        <p>${escapeHtml(product.description)}</p>
      </div>
      <footer class="product-footer">
        <div>
          <div class="price">${formatMoney(product.price)}</div>
          <button class="mini-button" data-action="add-cart" data-product-id="${escapeHtml(product.id)}">Queue Asset</button>
        </div>
        <div class="stock">
          ${product.stock} units
          <span>${escapeHtml(product.status)}</span>
        </div>
      </footer>
    </article>
  `;
}

function cartView() {
  const items = cartItems();
  const total = cartTotal();
  return `
    <main class="page checkout-grid">
      <section class="queued-list">
        <div class="section-head">
          <h1>Queued Assets (${cartCount()})</h1>
          <button class="link-button danger-text" data-action="clear-cart">Purge All</button>
        </div>
        ${
          items.length
            ? items.map(cartItem).join("")
            : `<div class="empty-state">Your asset queue is empty.</div>`
        }
        <button class="add-more" data-action="navigate" data-route="/products">${icons.plus()} Add More Assets</button>
      </section>
      <aside class="checkout-card">
        <div class="checkout-title">
          <span class="purple">${icons.shield()}</span>
          <h2>Identity Verification</h2>
        </div>
        <form class="checkout-form" data-action="checkout">
          <label class="field">
            <span>Target Designation</span>
            <input class="input" name="name" placeholder="Entity Name" required minlength="2" />
          </label>
          <label class="field">
            <span>Comm Link (Email)</span>
            <input class="input" name="email" type="email" placeholder="user@network.local" required />
          </label>
          <label class="field">
            <span>Secure Channel (Phone)</span>
            <input class="input" name="phone" placeholder="+1 (000) 000-0000" required minlength="6" />
          </label>
          <label class="field">
            <span>Drop Coordinates (Address)</span>
            <input class="input" name="address" placeholder="Physical Location Vector" required minlength="4" />
          </label>
          <div class="summary">
            <div class="summary-row"><span class="summary-label">Subtotal</span><span class="mono">${formatMoney(total)}</span></div>
            <div class="summary-row"><span class="summary-label">Processing Fee</span><span class="mono">$0.00</span></div>
            <div class="summary-row total"><span>Total</span><strong>${formatMoney(total)}</strong></div>
          </div>
          <button class="button primary" type="submit" ${items.length ? "" : "disabled"}>Authorize Transfer</button>
        </form>
      </aside>
    </main>
  `;
}

function cartItem(item) {
  return `
    <article class="cart-item">
      <span class="cube-tile">${icons.cube()}</span>
      <div>
        <h3>${escapeHtml(item.name)}</h3>
        <p>ID: ${escapeHtml(item.id)}</p>
      </div>
      <div class="cart-controls">
        <strong class="price">${formatMoney(item.lineTotal)}</strong>
        <span class="stepper" aria-label="Quantity controls">
          <button data-action="decrement" data-product-id="${escapeHtml(item.id)}">${icons.minus()}</button>
          <span>${item.quantity}</span>
          <button data-action="increment" data-product-id="${escapeHtml(item.id)}">${icons.plus()}</button>
        </span>
        <button class="link-button muted" data-action="remove-cart" data-product-id="${escapeHtml(item.id)}" aria-label="Remove item">${icons.trash()}</button>
      </div>
    </article>
  `;
}

function ordersView() {
  const query = state.orderSearch.toLowerCase();
  const orders = asArray(state.orders).filter((order) =>
    `${order.id} ${order.customerName} ${order.status} ${order.customerEmail}`.toLowerCase().includes(query)
  );
  return `
    <main class="page">
      <section class="page-heading">
        <div>
          <div class="eyebrow">${icons.grid()} TRANSACTION INDEX</div>
          <h1>Transaction Log</h1>
          <p>Global record of all system transfers and fulfilled requests.</p>
        </div>
      </section>
      <section class="toolbar">
        <label class="searchbox">
          ${icons.search()}
          <input class="input with-icon" data-action="order-search" value="${escapeHtml(state.orderSearch)}" placeholder="Search by ID, Entity, or Status..." />
        </label>
      </section>
      <section class="orders-list">
        ${
          orders.length
            ? orders.map(orderCard).join("")
            : `<div class="empty-state">No transactions match the current query.</div>`
        }
      </section>
    </main>
  `;
}

function orderCard(order) {
  const created = order.createdAt ? new Date(order.createdAt) : null;
  const dateText = created && !Number.isNaN(created.getTime())
    ? created.toLocaleString([], { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
    : "Date unavailable";
  const itemCount = asArray(order.items).reduce((sum, item) => sum + item.quantity, 0);
  return `
    <article class="order-card">
      <span class="cube-tile">${icons.cube()}</span>
      <div>
        <h2>#${escapeHtml(order.id)} <span class="badge ${statusClass(order.status)}">${escapeHtml(order.status)}</span></h2>
        <p>${escapeHtml(order.customerName)} <span class="muted">- ${escapeHtml(dateText)}</span></p>
      </div>
      <div class="order-stats">
        <div>
          <span>Total Value</span>
          <strong>${formatMoney(order.total)}</strong>
        </div>
        <div>
          <span>Items</span>
          <strong class="price">${itemCount}</strong>
        </div>
      </div>
    </article>
  `;
}

function statusClass(status) {
  if (status === "DELIVERED") return "delivered";
  if (status === "CANCELLED") return "cancelled";
  return "";
}

function adminLayout() {
  const tab = adminTab();
  return `
    <main class="admin-layout">
      <aside class="sidebar">
        <div class="sidebar-title">NEXUS ADMIN</div>
        <nav class="side-nav" aria-label="Admin">
          ${adminNavButton("dashboard", "Dashboard", icons.grid())}
          ${adminNavButton("products", "Products", icons.cube())}
          ${adminNavButton("orders", "Orders", icons.cart())}
          ${adminNavButton("customers", "Customers", icons.user())}
          ${adminNavButton("inventory", "Inventory", icons.database())}
        </nav>
        <button class="back-store" data-action="navigate" data-route="/products">${icons.arrow()} Back to Store</button>
      </aside>
      <section class="admin-main">${adminView(tab)}</section>
    </main>
  `;
}

function adminTab() {
  const [, , tab] = state.route.split("/");
  return tab || "dashboard";
}

function adminNavButton(tab, label, icon) {
  return `
    <button class="${adminTab() === tab ? "active" : ""}" data-action="navigate" data-route="/admin/${tab}">
      ${icon} ${label}
    </button>
  `;
}

function adminView(tab) {
  if (tab === "products") return adminProductsView();
  if (tab === "orders") return adminOrdersView();
  if (tab === "customers") return adminCustomersView();
  if (tab === "inventory") return adminInventoryView();
  return adminDashboardView();
}

function adminDashboardView() {
  const metrics = state.overview?.metrics || {};
  const lowStock = asArray(state.overview?.lowStock);
  return `
    <div class="admin-heading">
      <div class="eyebrow">${icons.shield()} COMMAND CENTER</div>
      <h1>Dashboard</h1>
      <p>Monitor sales, stock pressure, and active commerce operations.</p>
    </div>
    <section class="metric-grid">
      ${metricCard("Revenue", formatMoney(metrics.revenue))}
      ${metricCard("Orders", metrics.orders || 0)}
      ${metricCard("Products", metrics.products || 0)}
      ${metricCard("Low Stock", metrics.lowStock || 0)}
    </section>
    <section class="admin-panel">
      <div class="admin-topline">
        <h2>Inventory Alerts</h2>
        <button class="button" data-action="navigate" data-route="/admin/inventory">Open Inventory</button>
      </div>
      ${lowStock.length ? adminProductTable(lowStock, false) : `<div class="empty-state">No inventory alerts right now.</div>`}
    </section>
  `;
}

function metricCard(label, value) {
  return `<article class="metric-card"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></article>`;
}

function adminProductsView() {
  const editing = state.products.find((product) => product.id === state.editingProductId);
  return `
    <div class="admin-heading">
      <div class="eyebrow">${icons.cube()} PRODUCT CONTROL</div>
      <h1>Products</h1>
      <p>Add, update, delete, and monitor product inventory.</p>
    </div>
    <section class="admin-panel">
      <div class="admin-topline">
        <h2>${editing ? "Update Product" : "Add Product"}</h2>
        ${editing ? `<button class="button" data-action="cancel-edit">Cancel Edit</button>` : ""}
      </div>
      <form class="admin-form" data-action="product-form">
        <label class="field"><span>Name</span><input class="input" name="name" value="${escapeHtml(editing?.name || "")}" required /></label>
        <label class="field"><span>Category</span>${categorySelect(editing?.category || "Electronics")}</label>
        <label class="field"><span>Price</span><input class="input" name="price" type="number" min="0.01" step="0.01" value="${escapeHtml(editing?.price || "")}" required /></label>
        <label class="field"><span>Stock</span><input class="input" name="stock" type="number" min="0" step="1" value="${escapeHtml(editing?.stock ?? "")}" required /></label>
        <label class="field"><span>Description</span><input class="input" name="description" value="${escapeHtml(editing?.description || "")}" required /></label>
        <button class="button primary" type="submit">${editing ? "Update" : "Add"}</button>
      </form>
      ${adminProductTable(state.products, true)}
    </section>
  `;
}

function categorySelect(value) {
  const categories = asArray(state.categories).map((category) => text(category.name)).filter(Boolean);
  return `
    <select class="select" name="category">
      ${categories
        .map((category) => `<option value="${escapeHtml(category)}" ${category === value ? "selected" : ""}>${escapeHtml(category)}</option>`)
        .join("")}
    </select>
  `;
}

function adminProductTable(products, editable) {
  const rows = asArray(products).map(normalizeProduct).filter(Boolean);
  if (!rows.length) return `<div class="empty-state">No product records available.</div>`;
  return `
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Asset ID</th>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            ${editable ? "<th>Actions</th>" : ""}
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (product) => `
                <tr>
                  <td class="mono">#${escapeHtml(product.id)}</td>
                  <td><strong>${escapeHtml(product.name)}</strong><br><span class="muted">${escapeHtml(product.description)}</span></td>
                  <td class="purple mono">${escapeHtml(product.category)}</td>
                  <td class="mono">${formatMoney(product.price)}</td>
                  <td><span class="stock">${product.stock} units<span>${escapeHtml(product.status)}</span></span></td>
                  ${
                    editable
                      ? `<td class="row-actions">
                          <button class="mini-button" data-action="edit-product" data-product-id="${escapeHtml(product.id)}">Edit</button>
                          <button class="mini-button" data-action="delete-product" data-product-id="${escapeHtml(product.id)}">Delete</button>
                        </td>`
                      : ""
                  }
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function adminOrdersView() {
  return `
    <div class="admin-heading">
      <div class="eyebrow">${icons.cart()} ORDER CONTROL</div>
      <h1>Orders</h1>
      <p>Review customer orders and update delivery status.</p>
    </div>
    <section class="admin-panel">
      ${adminOrdersTable(state.orders)}
    </section>
  `;
}

function adminOrdersTable(orders) {
  const rows = asArray(orders).map(normalizeOrder).filter(Boolean);
  if (!rows.length) return `<div class="empty-state">No order records available.</div>`;
  const statuses = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];
  return `
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Entity</th>
            <th>Items</th>
            <th>Total</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (order) => `
                <tr>
                  <td class="mono">#${escapeHtml(order.id)}</td>
                  <td><strong>${escapeHtml(order.customerName)}</strong><br><span class="muted">${escapeHtml(order.customerEmail)}</span></td>
                  <td>${asArray(order.items).map((item) => `${escapeHtml(item.quantity)} x ${escapeHtml(item.name)}`).join("<br>")}</td>
                  <td class="mono purple">${formatMoney(order.total)}</td>
                  <td>
                    <select class="select" data-action="status-change" data-order-id="${escapeHtml(order.id)}">
                      ${statuses.map((status) => `<option value="${status}" ${status === order.status ? "selected" : ""}>${status}</option>`).join("")}
                    </select>
                  </td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function adminCustomersView() {
  const query = state.customerSearch.toLowerCase();
  const customers = state.customers.filter((customer) =>
    `${customer.id} ${customer.name} ${customer.email} ${customer.phone} ${customer.address} ${customer.status}`.toLowerCase().includes(query)
  );
  const highValue = asArray(state.overview?.highValueCustomers);
  return `
    <div class="admin-heading">
      <div class="eyebrow">${icons.star()} HIGH VALUE TARGETS</div>
      <h1>Customers</h1>
      <p>Customer database with contact channels, drop vectors, and value history.</p>
    </div>
    <section class="customer-strip">
      ${highValue.length ? highValue.map(customerValueCard).join("") : `<article class="customer-card"><h3>No targets</h3><p>Checkout data will appear here.</p></article>`}
    </section>
    <section class="admin-panel">
      <div class="admin-topline">
        <h2>Customer Database</h2>
        <label class="searchbox">
          ${icons.search()}
          <input class="input with-icon" data-action="customer-search" value="${escapeHtml(state.customerSearch)}" placeholder="Query entities by name or email..." />
        </label>
      </div>
      ${customerTable(customers)}
    </section>
  `;
}

function customerValueCard(customer) {
  return `
    <article class="customer-card">
      <h3>${escapeHtml(customer.name)}</h3>
      <p>${escapeHtml(customer.email)}</p>
      <footer>
        <span>${escapeHtml(customer.orderCount || 0)} orders</span>
        <strong>${formatMoney(customer.total)}</strong>
      </footer>
    </article>
  `;
}

function customerTable(customers) {
  const rows = asArray(customers).map(normalizeCustomer).filter(Boolean);
  if (!rows.length) return `<div class="empty-state">No customer records match the current query.</div>`;
  return `
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Entity ID</th>
            <th>Name</th>
            <th>Comm Link (Email)</th>
            <th>Secure Channel (Phone)</th>
            <th>Drop Vector (Address)</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (customer) => `
                <tr>
                  <td class="mono">${escapeHtml(customer.id)}</td>
                  <td><strong>${icons.user()} ${escapeHtml(customer.name)}</strong></td>
                  <td class="purple mono">${escapeHtml(customer.email)}</td>
                  <td class="mono">${escapeHtml(customer.phone)}</td>
                  <td><strong>${escapeHtml(customer.address)}</strong></td>
                  <td><span class="badge ${customer.status === "VIP" ? "vip" : ""}">${escapeHtml(customer.status)}</span></td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function adminInventoryView() {
  const rows = [...asArray(state.products)].sort((a, b) => a.stock - b.stock);
  return `
    <div class="admin-heading">
      <div class="eyebrow">${icons.database()} INVENTORY CONTROL</div>
      <h1>Inventory</h1>
      <p>Track stock levels and replenish assets before checkout pressure builds.</p>
    </div>
    <section class="admin-panel">
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Asset</th>
              <th>Category</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (product) => `
                  <tr>
                    <td><strong>#${escapeHtml(product.id)} ${escapeHtml(product.name)}</strong></td>
                    <td class="purple mono">${escapeHtml(product.category)}</td>
                    <td class="mono">${escapeHtml(product.stock)}</td>
                    <td><span class="badge ${product.stock <= 15 ? "" : "vip"}">${product.stock <= 15 ? "LOW" : "READY"}</span></td>
                    <td><button class="mini-button" data-action="restock-product" data-product-id="${escapeHtml(product.id)}">Restock +10</button></td>
                  </tr>
                `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function notFoundView() {
  return `
    <main class="page">
      <div class="empty-state">
        <div>
          <h1>Route not found</h1>
          <button class="button primary" data-action="navigate" data-route="/">Return to NEXUS</button>
        </div>
      </div>
    </main>
  `;
}

async function submitCheckout(form) {
  const items = state.cart.map((item) => ({ productId: item.productId, quantity: item.quantity }));
  const body = {
    customer: {
      name: form.name.value,
      email: form.email.value,
      phone: form.phone.value,
      address: form.address.value
    },
    items
  };
  try {
    const payload = await api("/api/orders", {
      method: "POST",
      body: JSON.stringify(body)
    });
    clearCart();
    await loadData();
    navigate("/orders");
    notify(`Transfer #${payload.order.id} authorized.`);
  } catch (error) {
    notify(error.message, true);
  }
}

async function submitProductForm(form) {
  const body = {
    name: form.name.value,
    category: form.category.value,
    price: Number(form.price.value),
    stock: Number.parseInt(form.stock.value, 10),
    description: form.description.value
  };
  const editingId = state.editingProductId;
  try {
    await api(editingId ? `/api/products/${editingId}` : "/api/products", {
      method: editingId ? "PUT" : "POST",
      body: JSON.stringify(body)
    });
    state.editingProductId = null;
    await loadData();
    navigate("/admin/products");
    notify(editingId ? "Product updated." : "Product added.");
  } catch (error) {
    notify(error.message, true);
  }
}

async function deleteProduct(productId) {
  const product = productById(productId);
  if (!product) return;
  if (!window.confirm(`Delete ${product.name}?`)) return;
  try {
    await api(`/api/products/${productId}`, { method: "DELETE" });
    removeFromCart(productId);
    await loadData();
    notify("Product deleted.");
  } catch (error) {
    notify(error.message, true);
  }
}

async function updateOrderStatus(orderId, status) {
  try {
    await api(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
    await loadData();
    notify("Order status updated.");
  } catch (error) {
    notify(error.message, true);
  }
}

async function restockProduct(productId) {
  const product = productById(productId);
  if (!product) return;
  try {
    await api(`/api/products/${productId}`, {
      method: "PUT",
      body: JSON.stringify({
        name: product.name,
        category: product.category,
        description: product.description,
        price: product.price,
        stock: product.stock + 10
      })
    });
    await loadData();
    notify(`${product.name} restocked.`);
  } catch (error) {
    notify(error.message, true);
  }
}

document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const action = control.dataset.action;

  if (action === "navigate") navigate(control.dataset.route || "/");
  if (action === "set-category") {
    state.filters.category = control.dataset.category || "All Types";
    render();
  }
  if (action === "add-cart") addToCart(control.dataset.productId);
  if (action === "increment") updateQuantity(control.dataset.productId, 1);
  if (action === "decrement") updateQuantity(control.dataset.productId, -1);
  if (action === "remove-cart") removeFromCart(control.dataset.productId);
  if (action === "clear-cart") clearCart();
  if (action === "edit-product") {
    state.editingProductId = control.dataset.productId;
    navigate("/admin/products");
    render();
  }
  if (action === "cancel-edit") {
    state.editingProductId = null;
    render();
  }
  if (action === "delete-product") deleteProduct(control.dataset.productId);
  if (action === "restock-product") restockProduct(control.dataset.productId);
});

document.addEventListener("input", (event) => {
  const control = event.target.closest("[data-action]");
  if (!control) return;
  clearTimeout(inputTimer);
  inputTimer = setTimeout(() => {
    if (control.dataset.action === "product-search") state.filters.search = control.value;
    if (control.dataset.action === "order-search") state.orderSearch = control.value;
    if (control.dataset.action === "customer-search") state.customerSearch = control.value;
    render();
  }, 120);
});

document.addEventListener("change", (event) => {
  const control = event.target.closest("[data-action]");
  if (!control) return;
  if (control.dataset.action === "status-change") {
    updateOrderStatus(control.dataset.orderId, control.value);
  }
});

document.addEventListener("submit", (event) => {
  const form = event.target.closest("form[data-action]");
  if (!form) return;
  event.preventDefault();
  if (form.dataset.action === "checkout") submitCheckout(form);
  if (form.dataset.action === "product-form") submitProductForm(form);
});

window.addEventListener("popstate", () => {
  state.route = window.location.pathname;
  render();
});

loadData();
