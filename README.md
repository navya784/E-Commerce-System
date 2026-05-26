# NEXUS E-Commerce Inventory And Sales System

A dark themed e-commerce project that recreates the storefront and admin workflow from the provided DBMS report screenshots.

## Features

- NEXUS landing page with storefront and command center entry points
- Product database with search, category filters, stock indicators, and cart actions
- Cart and checkout workflow with validated customer details
- Order transaction log with status badges and search
- Admin dashboard for products, orders, customers, and inventory
- Runtime-safe list rendering on the frontend and request validation on the backend
- Seeded local JSON database that updates when checkout or admin actions are performed

## Run

```bash
npm start
```

Open:

```text
http://localhost:5000
```

## Project Structure

```text
client/          Frontend HTML, CSS, and JavaScript SPA
server/          Node.js backend and REST API
database/        Seed data used to initialize the local database
lib/             Shared notes and validation details
scripts/         Utility scripts
artifacts/       Project artifacts
attached_assets/ Reference assets
```
