import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { fetchProducts, createProduct, updateProduct, deleteProduct } from "../../api/products";
import { usePermission } from "../../hooks/usePermission";

const S = {
  page: { padding: "28px 32px", maxWidth: 1100, margin: "0 auto" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 },
  title: { fontSize: 22, fontWeight: 800, color: "#1e293b", margin: 0 },
  addBtn: {
    padding: "9px 20px",
    background: "#4f46e5",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
  },
  toolbar: {
    display: "flex",
    gap: 12,
    marginBottom: 18,
    alignItems: "center",
  },
  searchWrap: { position: "relative", flex: 1, maxWidth: 360 },
  searchIcon: {
    position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)",
    color: "#94a3b8", fontSize: 14, pointerEvents: "none",
  },
  searchInput: {
    width: "100%", padding: "9px 12px 9px 32px", border: "1px solid #e2e8f0",
    borderRadius: 8, fontSize: 14, outline: "none", background: "#f8fafc",
    boxSizing: "border-box", color: "#1e293b",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    textAlign: "left", padding: "10px 14px", fontSize: 12, fontWeight: 700,
    color: "#64748b", borderBottom: "2px solid #e2e8f0", textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  td: {
    padding: "12px 14px", fontSize: 14, color: "#1e293b",
    borderBottom: "1px solid #f1f5f9", verticalAlign: "middle",
  },
  badge: {
    display: "inline-block", fontSize: 11, fontWeight: 700,
    padding: "2px 8px", borderRadius: 20,
  },
  actionBtn: {
    padding: "5px 12px", border: "none", borderRadius: 6, fontSize: 12,
    fontWeight: 600, cursor: "pointer", marginRight: 6,
  },
};

const EMPTY = { name: "", category: "", price: "", quantity: "" };

function ProductModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || EMPTY);
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Name is required");
    if (isNaN(parseFloat(form.price)) || parseFloat(form.price) < 0) return toast.error("Invalid price");
    setSaving(true);
    await onSave({ ...form, price: parseFloat(form.price), quantity: parseInt(form.quantity) || 0 });
    setSaving(false);
  };

  const inp = {
    width: "100%", padding: "8px 10px", border: "1px solid #e2e8f0", borderRadius: 7,
    fontSize: 14, outline: "none", boxSizing: "border-box", color: "#1e293b",
  };
  const lbl = { display: "block", fontSize: 12, fontWeight: 700, color: "#475569", marginBottom: 4 };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
    }}>
      <div style={{
        background: "#fff", borderRadius: 14, padding: 28, width: 440, maxWidth: "95vw",
        boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
      }}>
        <h2 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 800, color: "#1e293b" }}>
          {initial?.id ? "Edit Product" : "Add Product"}
        </h2>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={lbl}>Name *</label>
            <input style={inp} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Product name" />
          </div>
          <div>
            <label style={lbl}>Category</label>
            <input style={inp} value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="e.g. Beverages" />
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={lbl}>Price *</label>
              <input style={inp} type="number" step="0.01" min="0" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="0.00" />
            </div>
            <div style={{ flex: 1 }}>
              <label style={lbl}>Stock Qty</label>
              <input style={inp} type="number" min="0" value={form.quantity} onChange={(e) => set("quantity", e.target.value)} placeholder="0" />
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
            <button type="button" onClick={onClose}
              style={{ flex: 1, padding: "10px", background: "#f1f5f9", color: "#64748b", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
              Cancel
            </button>
            <button type="submit" disabled={saving}
              style={{ flex: 2, padding: "10px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: "pointer", opacity: saving ? 0.7 : 1 }}>
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function stockStyle(qty) {
  if (qty <= 0) return { background: "#fee2e2", color: "#dc2626" };
  if (qty <= 5) return { background: "#fef3c7", color: "#d97706" };
  return { background: "#dcfce7", color: "#16a34a" };
}

export default function Products() {
  const { can } = usePermission();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | "add" | product object

  const load = async () => {
    const data = await fetchProducts();
    if (Array.isArray(data)) setProducts(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.category || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (data) => {
    let result;
    if (modal?.id) {
      result = await updateProduct(modal.id, data);
    } else {
      result = await createProduct(data);
    }
    if (result?.id || result?.success || (result && !result.error)) {
      toast.success(modal?.id ? "Product updated" : "Product added");
      setModal(null);
      load();
    } else {
      toast.error(result?.error || "Failed to save product");
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    const result = await deleteProduct(product.id);
    if (result?.success || result === null || (result && !result.error)) {
      toast.success("Product deleted");
      load();
    } else {
      toast.error(result?.error || "Failed to delete product");
    }
  };

  return (
    <div style={S.page}>
      <div style={S.header}>
        <h1 style={S.title}>Products</h1>
        {can("products", "add") && (
          <button style={S.addBtn} onClick={() => setModal("add")}>+ Add Product</button>
        )}
      </div>

      <div style={S.toolbar}>
        <div style={S.searchWrap}>
          <span style={S.searchIcon}>🔍</span>
          <input
            style={S.searchInput}
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span style={{ color: "#64748b", fontSize: 13 }}>
          {filtered.length} product{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", overflow: "hidden" }}>
        <table style={S.table}>
          <thead>
            <tr style={{ background: "#f8fafc" }}>
              <th style={S.th}>Name</th>
              <th style={S.th}>Category</th>
              <th style={S.th}>Price</th>
              <th style={S.th}>Stock</th>
              {(can("products", "edit") || can("products", "delete")) && (
                <th style={{ ...S.th, textAlign: "right" }}>Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={5} style={{ ...S.td, textAlign: "center", color: "#94a3b8" }}>Loading…</td></tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={5} style={{ ...S.td, textAlign: "center", color: "#94a3b8" }}>No products found</td></tr>
            )}
            {!loading && filtered.map((p) => (
              <tr key={p.id} style={{ transition: "background 0.1s" }}
                onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"}
                onMouseLeave={(e) => e.currentTarget.style.background = ""}>
                <td style={{ ...S.td, fontWeight: 600 }}>{p.name}</td>
                <td style={S.td}>{p.category || <span style={{ color: "#94a3b8" }}>—</span>}</td>
                <td style={{ ...S.td, fontWeight: 700, color: "#4f46e5" }}>${parseFloat(p.price || 0).toFixed(2)}</td>
                <td style={S.td}>
                  <span style={{ ...S.badge, ...stockStyle(p.quantity) }}>
                    {p.quantity <= 0 ? "Out of stock" : p.quantity}
                  </span>
                </td>
                {(can("products", "edit") || can("products", "delete")) && (
                  <td style={{ ...S.td, textAlign: "right" }}>
                    {can("products", "edit") && (
                      <button
                        style={{ ...S.actionBtn, background: "#ede9fe", color: "#4f46e5" }}
                        onClick={() => setModal(p)}
                      >Edit</button>
                    )}
                    {can("products", "delete") && (
                      <button
                        style={{ ...S.actionBtn, background: "#fee2e2", color: "#dc2626" }}
                        onClick={() => handleDelete(p)}
                      >Delete</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <ProductModal
          initial={modal === "add" ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
