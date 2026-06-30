# POS Frontend

React client for the Point-of-Sale system. Handles the cashier checkout flow, inventory management, purchasing, reporting, and role-based admin tools.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Pages & Routes](#pages--routes)
- [Features](#features)
- [Permissions](#permissions)
- [State Management](#state-management)
- [Project Structure](#project-structure)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 |
| Routing | React Router DOM 7 |
| State | Jotai 2 (atoms with localStorage persistence) |
| HTTP | Axios 1.13 |
| Notifications | React Toastify |
| Styling | Inline CSS (no CSS framework) |

---

## Prerequisites

- Node.js 18+
- The [POS Backend](../pos-backend/Readme.MD) running on `http://localhost:3000`

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Set REACT_APP_SERVER_URL to your backend base URL

# 3. Start the development server
npm start
```

The app opens at `http://localhost:3001` by default.

**Build for production:**
```bash
npm run build
```

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `REACT_APP_SERVER_URL` | Backend base URL | `http://localhost:3000` |

---

## Pages & Routes

| Route | Page | Description |
|---|---|---|
| `/` | Login | Authentication entry point |
| `/` (authenticated) | Home / Checkout | Product grid + cart panel |
| `/products` | Products | Inventory CRUD |
| `/sales` | Sales | Sales history, invalidate sales |
| `/purchases` | Purchases | Purchase history, record and revert purchases |
| `/reports` | Reports | Daily summary dashboard |
| `/admin/users` | User Manager | Create users, assign roles, change passwords |
| `/admin/roles` | Role Manager | Define roles and permission matrices |

Unauthenticated users are shown the Login page regardless of the route.

---

## Features

### Checkout (Home)

- Product grid with search and category filter
- Click a product to add it to the active cart
- Stock level badges: green (in stock), orange (low), red (out of stock)
- **Multi-cart support** — create multiple named carts, switch between them with tabs, rename by double-clicking a tab
- Adjust quantities or remove items in the cart panel
- Checkout records the sale, auto-generates an invoice number, and deducts stock atomically

### Products

- List all products with current stock quantity
- Create, edit, and delete products (requires matching permissions)
- Stock quantity is updated alongside product edits

### Sales

- Date-range filter (persisted across sessions)
- Expandable rows show individual line items with quantities and unit prices
- Invalidate a sale to reverse stock and mark it as cancelled

### Purchases

- Record stock-in purchases against a supplier with per-item cost prices
- Date-range filter
- Revert a purchase to undo stock additions and mark it as reverted

### Daily Reports

- Pick any date to view that day's summary
- Metrics: total transactions, revenue, cost of goods sold, gross profit, margin %
- Top 10 products by revenue
- Sales volume by hour of day

### User Management

- List all users with their assigned role
- Create new users with role selection
- Change any user's role
- Change passwords (minimum 8 characters, with a strength indicator)

### Role Management

- Two-panel interface: role list on the left, permission matrix on the right
- Create and delete custom roles
- Edit role name, color badge, and individual `resource:action` permissions
- System roles (`super_admin`, `admin`, `cashier`) are read-only

---

## Permissions

The login response includes a flat permissions map that the frontend uses to conditionally render UI:

```json
{
  "products": { "view": true, "add": true, "edit": true, "delete": false },
  "sales":    { "view": true, "add": true, "invalidate_sale": false }
}
```

**Using permissions in components:**

```js
import usePermission from '../hooks/usePermission';

const { can } = usePermission();

if (can('products', 'add')) { /* show add button */ }
```

**PermissionGate component** — wraps UI that should only render for users with a specific permission:

```jsx
<PermissionGate resource="sales" action="invalidate_sale">
  <InvalidateButton />
</PermissionGate>
```

**Default role permissions:**

| Permission | Super Admin | Admin | Cashier |
|---|---|---|---|
| products: view | ✓ | ✓ | ✓ |
| products: add/edit/delete | ✓ | ✓ | — |
| sales: view/add | ✓ | ✓ | ✓ |
| sales: invalidate_sale | ✓ | ✓ | — |
| purchases: view/add/revert | ✓ | ✓ | — |
| users: view/add/edit/delete | ✓ | ✓ | — |
| reports: view | ✓ | ✓ | — |
| roles: view/add/edit/delete | ✓ | ✓ | — |
| carts: view/add/edit/delete | ✓ | ✓ | ✓ |

---

## State Management

Global state is managed with Jotai atoms, all persisted to `localStorage`:

| Atom | Contents |
|---|---|
| `atomUser` | Logged-in user, JWT token, permissions map, roleData |
| `atomProducts` | Cached products list |
| `atomUsers` | Cached users list (admin pages) |
| `atomCarts` | All carts for all users (filtered by current userId at runtime) |
| `atomActiveCartId` | ID of the currently selected cart |
| `atomSalesFilter` | Date range for the Sales page |
| `atomReportsDate` | Selected date for the Reports page |

Logging out clears `atomUser`; cart state is scoped per user ID so switching accounts does not mix carts.

---

## Project Structure

```
pos-frontend/
├── public/
├── src/
│   ├── index.js               # ReactDOM entry point
│   ├── App.js                 # Provider tree, ErrorBoundary, auth gate
│   ├── routes/
│   │   └── PageRoutes.jsx     # Route definitions
│   ├── pages/
│   │   ├── Login/
│   │   ├── Home/              # Checkout + product grid
│   │   ├── Products/
│   │   ├── Sales/
│   │   ├── Purchases/
│   │   ├── Reports/
│   │   └── Admin/
│   │       ├── UserManager/
│   │       └── RoleManager/
│   ├── components/
│   │   ├── CartPanel/         # Checkout sidebar, multi-cart tabs
│   │   ├── CartManager/
│   │   ├── Sidebar/           # Navigation, role badge
│   │   ├── Header/
│   │   ├── PermissionGate/    # Conditional render by permission
│   │   └── Card/
│   ├── hooks/
│   │   ├── usePermission.js   # Exposes can(resource, action)
│   │   ├── useCarts.js        # Multi-cart state, scoped to current user
│   │   └── useRouterScroll.js
│   ├── api/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── sales.js
│   │   ├── purchases.js
│   │   ├── suppliers.js
│   │   ├── reports.js
│   │   ├── roles.js
│   │   └── users.js
│   ├── axios/
│   │   └── axios.js           # Axios instance, Bearer token interceptor
│   └── store/
│       └── atoms.js           # Jotai atom definitions
├── .env
├── .env.example
└── package.json
```
