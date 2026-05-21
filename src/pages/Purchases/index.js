import { useState, useEffect, useRef } from "react";
import { useAtom } from "jotai";
import { toast } from "react-toastify";
import { fetchPurchases, createPurchase, revertPurchase } from "../../api/purchases";
import { fetchProducts } from "../../api/products";
import { fetchSuppliers } from "../../api/suppliers";
import { usePermission } from "../../hooks/usePermission";

function localDateStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function fmt(n) { return Number(n || 0).toFixed(2); }
function fmtDate(str) {
  if (!str) return "—";
  return new Date(str).toLocaleString();
}

const S = {
  page: { padding: "28px 32px", maxWidth: 1100, margin: "0 auto" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 12 },
  title: { fontSize: 22, fontWeight: 800, color: "#1e293b", margin: 0 },
  filters: { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" },
  filterLabel: { fontSize: 13, color: "#64748b", fontWeight: 600 },
  dateInput: { padding: "7px 10px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none", color: "#1e293b", background: "#f8fafc" },
  addBtn: { padding: "9px 20px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: "pointer" },
  fetchBtn: { padding: "7px 16px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { textAlign: "left", padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748b", borderBottom: "2px solid #e2e8f0", textTransform: "uppercase", letterSpacing: "0.05em" },
  td: { padding: "12px 14px", fontSize: 14, color: "#1e293b", borderBottom: "1px solid #f1f5f9", verticalAlign: "top" },
  expandBtn: { background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "#4f46e5", fontWeight: 600, padding: 0 },
  itemsList: { marginTop: 8, paddingLeft: 16, fontSize: 12, color: "#475569", lineHeight: 1.8 },
  revertBtn: { padding: "4px 10px", border: "none", borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: "pointer", background: "#fee2e2", color: "#dc2626" },
  badge: { display: "inline-block", fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 20, verticalAlign: "middle" },
};

// ── New Purchase Modal ─────────────────────────────────────────────────────────
function PurchaseModal({ products, suppliers, onSave, onClose }) {
  const [lines, setLines] = useState([{ product_id: "", quantity: 1, unit_cost: "" }]);
  const [supplierName, setSupplierName] = useState("");
  const [saving, setSaving] = useState(false);

  const addLine = () => setLines((l) => [...l, { product_id: "", quantity: 1, unit_cost: "" }]);
  const removeLine = (i) => setLines((l) => l.filter((_, idx) => idx !== i));
  const setLine = (i, key, val) =>
    setLines((l) => l.map((ln, idx) => idx === i ? { ...ln, [key]: val } : ln));

  const total = lines.reduce((s, l) => s + (Number(l.quantity) || 0) * (Number(l.unit_cost) || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (lines.some((l) => !l.product_id || !l.quantity || l.unit_cost === "")) {
      return toast.error("Fill all line item fields");
    }
    setSaving(true);
    const supplier = suppliers.find((s) => s.name.toLowerCase() === supplierName.trim().toLowerCase());
    await onSave({
      supplier_id: supplier?.id || null,
      items: lines.map((l) => ({
        product_id: Number(l.product_id),
        quantity: Number(l.quantity),
        unit_cost: Number(l.unit_cost),
      })),
    });
    setSaving(false);
  };

  const inp = { padding: "7px 9px", border: "1px solid #e2e8f0", borderRadius: 7, fontSize: 13, outline: "none", color: "#1e293b", width: "100%", boxSizing: "border-box" };
  const lbl = { fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div style={{ background: "#fff", borderRadius: 14, padding: 28, width: 560, maxWidth: "95vw", boxShadow: "0 20px 60px rgba(0,0,0,0.18)", maxHeight: "90vh", overflowY: "auto" }}>
        <h2 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 800, color: "#1e293b" }}>Record Purchase</h2>
        <form onSubmit={handleSubmit}>
          {/* Supplier */}
          <div style={{ marginBottom: 16 }}>
            <label style={lbl}>Supplier (optional)</label>
            <input
              style={inp}
              list="suppliers-list"
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              placeholder="Type supplier name…"
            />
            <datalist id="suppliers-list">
              {suppliers.map((s) => <option key={s.id} value={s.name} />)}
            </datalist>
          </div>

          {/* Line items */}
          <div style={{ marginBottom: 8 }}>
            <label style={lbl}>Items</label>
            {lines.map((line, i) => (
              <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "center" }}>
                <select
                  style={{ ...inp, flex: 2 }}
                  value={line.product_id}
                  onChange={(e) => {
                    const prod = products.find((p) => p.id === Number(e.target.value));
                    setLine(i, "product_id", e.target.value);
                    if (prod) setLine(i, "unit_cost", prod.cost_price || "");
                  }}
                  required
                >
                  <option value="">Select product…</option>
                  {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <input
                  style={{ ...inp, flex: 1 }}
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Qty"
                  value={line.quantity}
                  onChange={(e) => setLine(i, "quantity", e.target.value)}
                  required
                />
                <input
                  style={{ ...inp, flex: 1 }}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Unit cost"
                  value={line.unit_cost}
                  onChange={(e) => setLine(i, "unit_cost", e.target.value)}
                  required
                />
                <button type="button" onClick={() => removeLine(i)}
                  style={{ background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 6, padding: "6px 10px", cursor: "pointer", fontWeight: 700, flexShrink: 0 }}>
                  ✕
                </button>
              </div>
            ))}
            <button type="button" onClick={addLine}
              style={{ background: "none", border: "1.5px dashed #e2e8f0", color: "#64748b", borderRadius: 7, padding: "7px 14px", fontSize: 13, cursor: "pointer", width: "100%", marginTop: 4 }}>
              + Add Line Item
            </button>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20 }}>
            <span style={{ fontWeight: 800, fontSize: 16, color: "#1e293b" }}>Total: ${fmt(total)}</span>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" onClick={onClose}
                style={{ padding: "9px 18px", background: "#f1f5f9", color: "#64748b", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                Cancel
              </button>
              <button type="submit" disabled={saving}
                style={{ padding: "9px 24px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: "pointer", opacity: saving ? 0.7 : 1 }}>
                {saving ? "Saving…" : "Save Purchase"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function Purchases() {
  const { can } = usePermission();
  const today = localDateStr();
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [purchases, setPurchases] = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [acting, setActing] = useState(null);

  const load = async () => {
    setLoading(true);
    const data = await fetchPurchases({ from, to, limit: 200 });
    setPurchases(Array.isArray(data) ? data : data?.data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    fetchProducts().then((d) => { if (Array.isArray(d)) setProducts(d); });
    fetchSuppliers().then((d) => { if (Array.isArray(d)) setSuppliers(d); else if (d?.data) setSuppliers(d.data); });
  }, []);

  const toggleExpand = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleRevert = async (purchase) => {
    if (!window.confirm(`Revert purchase ${purchase.invoice_number}? Stock added by this purchase will be deducted.`)) return;
    setActing(purchase.id);
    const result = await revertPurchase(purchase.id);
    if (result?.success) {
      toast.success(`Purchase ${purchase.invoice_number} reverted — stock adjusted`);
      load();
    } else {
      toast.error(result?.error || "Failed to revert purchase");
    }
    setActing(null);
  };

  const handleSave = async (data) => {
    const result = await createPurchase(data);
    if (result?.success) {
      toast.success(`Purchase recorded! PO: ${result.invoice_number} — $${fmt(result.total)}`);
      setShowModal(false);
      load();
    } else {
      toast.error(result?.error || "Failed to record purchase");
    }
  };

  const activePurchases = purchases.filter((p) => p.status !== "reverted");
  const totalCost = activePurchases.reduce((s, p) => s + parseFloat(p.total || 0), 0);
  const showActions = can("purchases", "revert");

  return (
    <div style={S.page}>
      <div style={S.header}>
        <h1 style={S.title}>Purchases</h1>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <div style={S.filters}>
            <span style={S.filterLabel}>From</span>
            <input type="date" style={S.dateInput} value={from} onChange={(e) => setFrom(e.target.value)} />
            <span style={S.filterLabel}>To</span>
            <input type="date" style={S.dateInput} value={to} onChange={(e) => setTo(e.target.value)} />
            <button style={S.fetchBtn} onClick={load}>Filter</button>
          </div>
          {can("purchases", "add") && (
            <button style={S.addBtn} onClick={() => setShowModal(true)}>+ Record Purchase</button>
          )}
        </div>
      </div>

      {purchases.length > 0 && (
        <div style={{ display: "flex", gap: 16, marginBottom: 18, flexWrap: "wrap" }}>
          {[
            { label: "Active Purchases", value: activePurchases.length, color: "#4f46e5" },
            { label: "Total Cost", value: `$${fmt(totalCost)}`, color: "#dc2626" },
            { label: "Reverted", value: purchases.length - activePurchases.length, color: "#94a3b8" },
          ].map((stat) => (
            <div key={stat.label} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "12px 20px", display: "flex", flexDirection: "column", gap: 2, minWidth: 140 }}>
              <span style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>{stat.label}</span>
              <span style={{ fontSize: 22, fontWeight: 800, color: stat.color }}>{stat.value}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", overflow: "hidden" }}>
        <table style={S.table}>
          <thead>
            <tr style={{ background: "#f8fafc" }}>
              <th style={S.th}>PO #</th>
              <th style={S.th}>Date</th>
              <th style={S.th}>Supplier</th>
              <th style={S.th}>Recorded By</th>
              <th style={S.th}>Items</th>
              <th style={{ ...S.th, textAlign: "right" }}>Total Cost</th>
              {showActions && <th style={{ ...S.th, textAlign: "right" }}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={showActions ? 7 : 6} style={{ ...S.td, textAlign: "center", color: "#94a3b8" }}>Loading…</td></tr>
            )}
            {!loading && purchases.length === 0 && (
              <tr><td colSpan={showActions ? 7 : 6} style={{ ...S.td, textAlign: "center", color: "#94a3b8" }}>No purchases found for this date range.</td></tr>
            )}
            {!loading && purchases.map((p) => {
              const reverted = p.status === "reverted";
              const isOpen = expanded[p.id];
              const items = p.items || [];
              const rowStyle = reverted ? { opacity: 0.5 } : {};
              const textStyle = reverted ? { textDecoration: "line-through" } : {};
              return (
                <tr key={p.id} style={rowStyle}
                  onMouseEnter={(e) => { if (!reverted) e.currentTarget.style.background = "#f8fafc"; }}
                  onMouseLeave={(e) => e.currentTarget.style.background = ""}>
                  <td style={{ ...S.td, fontWeight: 600 }}>
                    <span style={{ color: reverted ? "#94a3b8" : "#4f46e5", ...textStyle }}>
                      {p.invoice_number}
                    </span>
                    {reverted && (
                      <span style={{ ...S.badge, background: "#f1f5f9", color: "#64748b", marginLeft: 6 }}>
                        Reverted
                      </span>
                    )}
                  </td>
                  <td style={{ ...S.td, ...textStyle }}>{fmtDate(p.created_at)}</td>
                  <td style={{ ...S.td, ...textStyle }}>{p.supplier_name || <span style={{ color: "#94a3b8" }}>—</span>}</td>
                  <td style={{ ...S.td, ...textStyle }}>{p.recorded_by}</td>
                  <td style={S.td}>
                    <button style={S.expandBtn} onClick={() => toggleExpand(p.id)}>
                      {items.length} item{items.length !== 1 ? "s" : ""} {isOpen ? "▲" : "▼"}
                    </button>
                    {isOpen && items.length > 0 && (
                      <ul style={S.itemsList}>
                        {items.map((item, idx) => (
                          <li key={idx}>
                            {item.product_name} × {item.quantity} @ ${fmt(item.unit_cost)}
                            {" "}= ${fmt(item.quantity * item.unit_cost)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                  <td style={{ ...S.td, textAlign: "right", fontWeight: 800, color: reverted ? "#94a3b8" : "#dc2626", ...textStyle }}>
                    ${fmt(p.total)}
                  </td>
                  {showActions && (
                    <td style={{ ...S.td, textAlign: "right" }}>
                      {!reverted && (
                        <button
                          style={{ ...S.revertBtn, opacity: acting === p.id ? 0.6 : 1 }}
                          disabled={acting === p.id}
                          onClick={() => handleRevert(p)}
                        >
                          {acting === p.id ? "…" : "Revert"}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
          {activePurchases.length > 0 && !loading && (
            <tfoot>
              <tr style={{ background: "#f8fafc" }}>
                <td colSpan={5} style={{ ...S.td, fontWeight: 700, color: "#64748b" }}>
                  Active total ({activePurchases.length} purchases)
                </td>
                <td style={{ ...S.td, fontWeight: 800, fontSize: 16, color: "#1e293b", textAlign: "right" }}>
                  ${fmt(totalCost)}
                </td>
                {showActions && <td />}
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {showModal && (
        <PurchaseModal
          products={products}
          suppliers={suppliers}
          onSave={handleSave}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
