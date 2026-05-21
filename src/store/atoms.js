import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

// Currently logged-in user
export const atomUser = atomWithStorage("user", {});

// Products catalog
export const atomProducts = atomWithStorage("products", []);

// ─── RBAC constants ───────────────────────────────────────────────────────────
export const ACTIONS = [
  "view",
  "add",
  "edit",
  "delete",
  "revert",
  "invalidate_sale",
];
export const RESOURCES = [
  "products",
  "sales",
  "purchases",
  "users",
  "reports",
  "carts",
  "roles",
];

export const RESOURCE_LABELS = {
  products: "Products",
  sales: "Sales",
  purchases: "Purchases",
  users: "Users",
  reports: "Reports",
  carts: "Carts",
  roles: "Roles",
};

export const ACTION_LABELS = {
  view: "View",
  add: "Add",
  edit: "Edit",
  delete: "Delete",
  revert: "Revert",
  invalidate_sale: "Invalidate Sale",
};

// ─── Users list (admin management) ───────────────────────────────────────────
export const atomUsers = atomWithStorage("users_list", []);

// ─── Multiple named carts ─────────────────────────────────────────────────────
// All carts for all users stored together; filtered by userId when reading.
export const atomCarts = atomWithStorage("carts", []);
export const atomActiveCartId = atomWithStorage("activeCartId", null);

// Derived: the currently active cart object (read-only derived atom)
export const atomActiveCart = atom((get) => {
  const carts = get(atomCarts);
  const activeId = get(atomActiveCartId);
  return carts.find((c) => c.id === activeId) || null;
});

// ─── Persisted filter state ───────────────────────────────────────────────────
function localDateStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const atomSalesFilter = atomWithStorage("salesFilter", {
  from: localDateStr(),
  to: localDateStr(),
});

export const atomReportsDate = atomWithStorage("reportsDate", localDateStr());
