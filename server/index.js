import { createServer } from "node:http";
import { createReadStream, existsSync } from "node:fs";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const clientDir = join(rootDir, "client");
const seedPath = join(rootDir, "database", "seed.json");
const dbPath = join(__dirname, "db.json");
const port = Number(process.env.PORT || 5000);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

let db = await loadDatabase();

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function cleanText(value, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function toMoney(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? Math.round(amount * 100) / 100 : 0;
}

function nextNumericId(rows, width, prefix = "") {
  const max = asArray(rows).reduce((highest, row) => {
    const raw = cleanText(row.id).replace(prefix, "");
    const numeric = Number.parseInt(raw, 10);
    return Number.isFinite(numeric) ? Math.max(highest, numeric) : highest;
  }, 0);
  return `${prefix}${String(max + 1).padStart(width, "0")}`;
}

async function loadDatabase() {
  await mkdir(__dirname, { recursive: true });
  if (existsSync(dbPath)) {
    const parsed = JSON.parse(await readFile(dbPath, "utf8"));
    return normalizeDatabase(parsed);
  }

  const seeded = normalizeDatabase(JSON.parse(await readFile(seedPath, "utf8")));
  await saveDatabase(seeded);
  return seeded;
}

function normalizeDatabase(value) {
  return {
    categories: asArray(value?.categories),
    products: asArray(value?.products).map(normalizeProduct).filter(Boolean),
    customers: asArray(value?.customers).map(normalizeCustomer).filter(Boolean),
    orders: asArray(value?.orders).map(normalizeOrder).filter(Boolean)
  };
}

function normalizeProduct(product) {
  if (!product || typeof product !== "object") return null;
  const name = cleanText(product.name);
  if (!name) return null;
  return {
    id: cleanText(product.id) || nextNumericId(db?.products || [], 6),
    name,
    category: cleanText(product.category, "Uncategorized"),
    description: cleanText(product.description),
    price: toMoney(product.price),
    stock: Math.max(0, Number.parseInt(product.stock, 10) || 0),
    status: cleanText(product.status, "IN STOCK")
  };
}

function normalizeCustomer(customer) {
  if (!customer || typeof customer !== "object") return null;
  const name = cleanText(customer.name);
  const email = cleanText(customer.email).toLowerCase();
  if (!name || !email) return null;
  return {
    id: cleanText(customer.id) || nextNumericId(db?.customers || [], 5, "E-"),
    name,
    email,
    phone: cleanText(customer.phone),
    address: cleanText(customer.address),
    status: cleanText(customer.status, "STANDARD").toUpperCase()
  };
}

function normalizeOrder(order) {
  if (!order || typeof order !== "object") return null;
  const items = asArray(order.items)
    .map((item) => ({
      productId: cleanText(item?.productId),
      name: cleanText(item?.name),
      quantity: Math.max(1, Number.parseInt(item?.quantity, 10) || 1),
      price: toMoney(item?.price)
    }))
    .filter((item) => item.productId && item.name);

  if (!cleanText(order.id) || !cleanText(order.customerName)) return null;
  return {
    id: cleanText(order.id),
    customerId: cleanText(order.customerId),
    customerName: cleanText(order.customerName),
    customerEmail: cleanText(order.customerEmail).toLowerCase(),
    phone: cleanText(order.phone),
    address: cleanText(order.address),
    status: cleanText(order.status, "PENDING").toUpperCase(),
    createdAt: cleanText(order.createdAt) || new Date().toISOString(),
    items,
    total: toMoney(order.total || items.reduce((sum, item) => sum + item.price * item.quantity, 0))
  };
}

async function saveDatabase(nextDb = db) {
  await writeFile(dbPath, `${JSON.stringify(nextDb, null, 2)}\n`, "utf8");
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(payload));
}

async function readJsonBody(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    const error = new Error("Request body must be valid JSON.");
    error.statusCode = 400;
    throw error;
  }
}

function validateProductInput(body, existingId = null) {
  const name = cleanText(body?.name);
  const category = cleanText(body?.category);
  const description = cleanText(body?.description);
  const price = Number(body?.price);
  const stock = Number.parseInt(body?.stock, 10);
  const validCategories = new Set(asArray(db.categories).map((item) => item.name));

  if (!name) return { error: "Product name is required." };
  if (!category || !validCategories.has(category)) return { error: "Choose a valid product category." };
  if (!Number.isFinite(price) || price <= 0) return { error: "Product price must be greater than zero." };
  if (!Number.isInteger(stock) || stock < 0) return { error: "Product stock cannot be negative." };

  return {
    product: {
      id: existingId || nextNumericId(db.products, 6),
      name,
      category,
      description,
      price: toMoney(price),
      stock,
      status: stock > 0 ? "IN STOCK" : "OUT OF STOCK"
    }
  };
}

function validateCustomerInput(customer) {
  const name = cleanText(customer?.name);
  const email = cleanText(customer?.email).toLowerCase();
  const phone = cleanText(customer?.phone);
  const address = cleanText(customer?.address);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (name.length < 2) return { error: "Entity name must contain at least 2 characters." };
  if (!emailPattern.test(email)) return { error: "Enter a valid email address." };
  if (phone.length < 6) return { error: "Secure channel phone number is required." };
  if (address.length < 4) return { error: "Drop coordinates address is required." };

  return { customer: { name, email, phone, address } };
}

function buildOverview() {
  const products = asArray(db.products);
  const orders = asArray(db.orders);
  const customers = asArray(db.customers);
  const revenue = toMoney(orders.reduce((sum, order) => sum + toMoney(order.total), 0));
  const lowStock = products.filter((product) => Number(product.stock) <= 15);

  const customerTotals = customers.map((customer) => {
    const customerOrders = orders.filter((order) => order.customerId === customer.id || order.customerEmail === customer.email);
    const total = toMoney(customerOrders.reduce((sum, order) => sum + toMoney(order.total), 0));
    return {
      ...customer,
      orderCount: customerOrders.length,
      total
    };
  });

  return {
    metrics: {
      revenue,
      orders: orders.length,
      products: products.length,
      customers: customers.length,
      lowStock: lowStock.length
    },
    highValueCustomers: customerTotals
      .filter((customer) => customer.orderCount > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5),
    lowStock
  };
}

async function handleApi(request, response, url) {
  const pathParts = url.pathname.split("/").filter(Boolean);
  const method = request.method || "GET";

  if (method === "GET" && url.pathname === "/api/health") {
    return sendJson(response, 200, { ok: true, name: "NEXUS API" });
  }

  if (method === "GET" && url.pathname === "/api/categories") {
    return sendJson(response, 200, { categories: asArray(db.categories) });
  }

  if (method === "GET" && url.pathname === "/api/products") {
    const search = cleanText(url.searchParams.get("search")).toLowerCase();
    const category = cleanText(url.searchParams.get("category"));
    const sort = cleanText(url.searchParams.get("sort"), "featured");
    let products = [...asArray(db.products)];

    if (search) {
      products = products.filter((product) =>
        `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(search)
      );
    }

    if (category && category !== "All Types") {
      products = products.filter((product) => product.category === category);
    }

    if (sort === "price-asc") products.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") products.sort((a, b) => b.price - a.price);
    if (sort === "stock-asc") products.sort((a, b) => a.stock - b.stock);

    return sendJson(response, 200, { products });
  }

  if (method === "GET" && pathParts[1] === "products" && pathParts[2]) {
    const product = asArray(db.products).find((item) => item.id === pathParts[2]);
    return product
      ? sendJson(response, 200, { product })
      : sendJson(response, 404, { error: "Product not found." });
  }

  if (method === "POST" && url.pathname === "/api/products") {
    const body = await readJsonBody(request);
    const { product, error } = validateProductInput(body);
    if (error) return sendJson(response, 422, { error });
    db.products.unshift(product);
    await saveDatabase();
    return sendJson(response, 201, { product });
  }

  if (method === "PUT" && pathParts[1] === "products" && pathParts[2]) {
    const index = db.products.findIndex((item) => item.id === pathParts[2]);
    if (index === -1) return sendJson(response, 404, { error: "Product not found." });
    const body = await readJsonBody(request);
    const { product, error } = validateProductInput(body, pathParts[2]);
    if (error) return sendJson(response, 422, { error });
    db.products[index] = product;
    await saveDatabase();
    return sendJson(response, 200, { product });
  }

  if (method === "DELETE" && pathParts[1] === "products" && pathParts[2]) {
    const before = db.products.length;
    db.products = db.products.filter((item) => item.id !== pathParts[2]);
    if (db.products.length === before) return sendJson(response, 404, { error: "Product not found." });
    await saveDatabase();
    return sendJson(response, 200, { ok: true });
  }

  if (method === "GET" && url.pathname === "/api/orders") {
    const search = cleanText(url.searchParams.get("search")).toLowerCase();
    let orders = [...asArray(db.orders)].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (search) {
      orders = orders.filter((order) =>
        `${order.id} ${order.customerName} ${order.customerEmail} ${order.status}`.toLowerCase().includes(search)
      );
    }
    return sendJson(response, 200, { orders });
  }

  if (method === "POST" && url.pathname === "/api/orders") {
    const body = await readJsonBody(request);
    const { customer, error } = validateCustomerInput(body?.customer);
    if (error) return sendJson(response, 422, { error });

    const requestedItems = asArray(body?.items);
    if (!requestedItems.length) return sendJson(response, 422, { error: "Queue at least one asset before checkout." });

    const orderItems = [];
    for (const item of requestedItems) {
      const productId = cleanText(item?.productId);
      const quantity = Number.parseInt(item?.quantity, 10);
      const product = db.products.find((entry) => entry.id === productId);
      if (!product) return sendJson(response, 422, { error: `Product ${productId || "unknown"} is unavailable.` });
      if (!Number.isInteger(quantity) || quantity <= 0) return sendJson(response, 422, { error: "Item quantity must be positive." });
      if (product.stock < quantity) return sendJson(response, 422, { error: `${product.name} has only ${product.stock} units in stock.` });
      orderItems.push({
        productId: product.id,
        name: product.name,
        quantity,
        price: product.price
      });
    }

    const total = toMoney(orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0));
    let savedCustomer = db.customers.find((entry) => entry.email === customer.email);
    if (savedCustomer) {
      savedCustomer = {
        ...savedCustomer,
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        status: total >= 300 ? "VIP" : savedCustomer.status
      };
      db.customers = db.customers.map((entry) => (entry.id === savedCustomer.id ? savedCustomer : entry));
    } else {
      savedCustomer = {
        id: nextNumericId(db.customers, 5, "E-"),
        ...customer,
        status: total >= 300 ? "VIP" : "STANDARD"
      };
      db.customers.push(savedCustomer);
    }

    for (const item of orderItems) {
      const product = db.products.find((entry) => entry.id === item.productId);
      product.stock = Math.max(0, product.stock - item.quantity);
      product.status = product.stock > 0 ? "IN STOCK" : "OUT OF STOCK";
    }

    const order = {
      id: nextNumericId(db.orders, 6),
      customerId: savedCustomer.id,
      customerName: savedCustomer.name,
      customerEmail: savedCustomer.email,
      phone: savedCustomer.phone,
      address: savedCustomer.address,
      status: "PENDING",
      createdAt: new Date().toISOString(),
      items: orderItems,
      total
    };

    db.orders.push(order);
    await saveDatabase();
    return sendJson(response, 201, { order });
  }

  if (method === "PATCH" && pathParts[1] === "orders" && pathParts[2] && pathParts[3] === "status") {
    const body = await readJsonBody(request);
    const status = cleanText(body?.status).toUpperCase();
    const allowed = new Set(["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]);
    if (!allowed.has(status)) return sendJson(response, 422, { error: "Choose a valid order status." });
    const order = db.orders.find((entry) => entry.id === pathParts[2]);
    if (!order) return sendJson(response, 404, { error: "Order not found." });
    order.status = status;
    await saveDatabase();
    return sendJson(response, 200, { order });
  }

  if (method === "GET" && url.pathname === "/api/customers") {
    const search = cleanText(url.searchParams.get("search")).toLowerCase();
    let customers = [...asArray(db.customers)];
    if (search) {
      customers = customers.filter((customer) =>
        `${customer.id} ${customer.name} ${customer.email} ${customer.phone} ${customer.address} ${customer.status}`
          .toLowerCase()
          .includes(search)
      );
    }
    return sendJson(response, 200, { customers });
  }

  if (method === "GET" && url.pathname === "/api/admin/overview") {
    return sendJson(response, 200, buildOverview());
  }

  if (method === "POST" && url.pathname === "/api/auth/login") {
    const body = await readJsonBody(request);
    const email = cleanText(body?.email).toLowerCase();
    const password = cleanText(body?.password);
    if (!email || !password) return sendJson(response, 422, { error: "Email and password are required." });
    const role = email.includes("admin") ? "admin" : "customer";
    return sendJson(response, 200, {
      token: `demo-token-${Date.now()}`,
      user: {
        id: role === "admin" ? "ADM-0001" : "CUS-0001",
        name: role === "admin" ? "NEXUS Admin" : email.split("@")[0],
        email,
        role
      }
    });
  }

  return sendJson(response, 404, { error: "API route not found." });
}

async function serveStatic(request, response, url) {
  const requestedPath = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const filePath = resolve(clientDir, `.${requestedPath}`);
  if (!filePath.startsWith(clientDir)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  const targetPath = await resolveStaticTarget(filePath);
  const contentType = mimeTypes[extname(targetPath)] || "application/octet-stream";
  response.writeHead(200, { "Content-Type": contentType });
  createReadStream(targetPath).pipe(response);
}

async function resolveStaticTarget(filePath) {
  try {
    const details = await stat(filePath);
    if (details.isFile()) return filePath;
  } catch {
    return join(clientDir, "index.html");
  }
  return join(clientDir, "index.html");
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url || "/", `http://${request.headers.host || `localhost:${port}`}`);
  try {
    if (url.pathname.startsWith("/api/")) {
      await handleApi(request, response, url);
      return;
    }
    await serveStatic(request, response, url);
  } catch (error) {
    const statusCode = Number(error.statusCode) || 500;
    sendJson(response, statusCode, { error: error.message || "Unexpected server error." });
  }
});

server.listen(port, () => {
  console.log(`NEXUS E-Commerce System running at http://localhost:${port}`);
});
