import { useState, useEffect } from "react";
import { useAtom } from "jotai";
import { toast } from "react-toastify";
import { fetchSales, invalidateSale } from "../../api/sales";
import { usePermission } from "../../hooks/usePermission";
import { atomSalesFilter } from "../../store/atoms";

function fmt(n) { return Number(n || 0).toFixed(2); }
function fmtDate(str) {
  if (!str) return "—";
  return new Date(str).toLocaleString();
}

const S = {
  page: { padding: "28px 32px", maxWidth: 1100, margin: "0 auto" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 },
  title: { fontSize: 22, fontWeight: 800, color: "#1e293b", margin: 0 },
  filters: { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" },
  filterLabel: { fontSize: 13, color: "#64748b", fontWeight: 600 },
  dateInput: { padding: "7px 10px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, outline: "none", color: "#1e293b", background: "#f8fafc" },
  fetchBtn: { padding: "7px 16px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { textAlign: "left", padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#64748b", borderBottom: "2px solid #e2e8f0", textTransform: "uppercase", letterSpacing: "0.05em" },
  td: { padding: "12px 14px", fontSize: 14, color: "#1e293b", borderBottom: "1px solid #f1f5f9", verticalAlign: "top" },
  expandBtn: { background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "#4f46e5", fontWeight: 600, padding: 0 },
  itemsList: { marginTop: 8, paddingLeft: 16, fontSize: 12, color: "#475569", lineHeight: 1.8 },
  invalidateBtn: {
    padding: "4px 10px", border: "none", borderRadius: 6, fontSize: 11,
    fontWeight: 700, cursor: "pointer", background: "#fee2e2", color: "#dc2626",
  },
  badge: {
    display: "inline-block", fontSize: 10, fontWeight: 700,
    padding: "2px 7px", borderRadius: 20, verticalAlign: "middle",
  },
};

export default function Sales() {
  const { can } = usePermission();
  const [filter, setFilter] = useAtom(atomSalesFilter);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [acting, setActing] = useState(null); // id currently being processed

  const load = async () => {
    setLoading(true);
    const data = await fetchSales({ from: filter.from, to: filter.to, limit: 200 });
    setSales(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggleExpand = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleInvalidate = async (sale) => {
    if (!window.confirm(`Invalidate sale ${sale.invoice_number}? Stock will be restored.`)) return;
    setActing(sale.id);
    const result = await invalidateSale(sale.id);
    if (result?.success) {
      toast.success(`Sale ${sale.invoice_number} invalidated — stock restored`);
      load();
    } else {
      toast.error(result?.error || "Failed to invalidate sale");
    }
    setActing(null);
  };

  const activeSales = sales.filter((s) => s.status !== "invalidated");
  const activeTotal = activeSales.reduce((s, sale) => s + parseFloat(sale.total || 0), 0);

  const showActions = can("sales", "invalidate_sale");

  return (
    <div style={S.page}>
      <div style={S.header}>
        <h1 style={S.title}>Sales History</h1>
        <div style={S.filters}>
          <span style={S.filterLabel}>From</span>
          <input type="date" style={S.dateInput} value={filter.from}
            onChange={(e) => setFilter((f) => ({ ...f, from: e.target.value }))} />
          <span style={S.filterLabel}>To</span>
          <input type="date" style={S.dateInput} value={filter.to}
            onChange={(e) => setFilter((f) => ({ ...f, to: e.target.value }))} />
          <button style={S.fetchBtn} onClick={load}>Filter</button>
        </div>
      </div>

      {sales.length > 0 && (
        <div style={{ display: "flex", gap: 16, marginBottom: 18, flexWrap: "wrap" }}>
          {[
            { label: "Active Sales", value: activeSales.length, color: "#4f46e5" },
            { label: "Revenue", value: `$${fmt(activeTotal)}`, color: "#16a34a" },
            { label: "Invalidated", value: sales.length - activeSales.length, color: "#dc2626" },
          ].map((stat) => (
            <div key={stat.label} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "12px 20px", display: "flex", flexDirection: "column", gap: 2, minWidth: 130 }}>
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
              <th style={S.th}>Invoice</th>
              <th style={S.th}>Date</th>
              <th style={S.th}>Cashier</th>
              <th style={S.th}>Items</th>
              <th style={{ ...S.th, textAlign: "right" }}>Total</th>
              {showActions && <th style={{ ...S.th, textAlign: "right" }}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={showActions ? 6 : 5} style={{ ...S.td, textAlign: "center", color: "#94a3b8" }}>Loading…</td></tr>
            )}
            {!loading && sales.length === 0 && (
              <tr><td colSpan={showActions ? 6 : 5} style={{ ...S.td, textAlign: "center", color: "#94a3b8" }}>No sales found for this date range.</td></tr>
            )}
            {!loading && sales.map((sale) => {
              const invalidated = sale.status === "invalidated";
              const isOpen = expanded[sale.id];
              const items = sale.items || [];
              const rowStyle = invalidated ? { opacity: 0.5 } : {};
              const textStyle = invalidated ? { textDecoration: "line-through" } : {};
              return (
                <tr key={sale.id} style={rowStyle}
                  onMouseEnter={(e) => { if (!invalidated) e.currentTarget.style.background = "#f8fafc"; }}
                  onMouseLeave={(e) => e.currentTarget.style.background = ""}>
                  <td style={{ ...S.td, fontWeight: 600 }}>
                    <span style={{ color: invalidated ? "#94a3b8" : "#4f46e5", ...textStyle }}>
                      {sale.invoice_number}
                    </span>
                    {invalidated && (
                      <span style={{ ...S.badge, background: "#fee2e2", color: "#dc2626", marginLeft: 6 }}>
                        Invalidated
                      </span>
                    )}
                  </td>
                  <td style={{ ...S.td, ...textStyle }}>{fmtDate(sale.created_at)}</td>
                  <td style={{ ...S.td, ...textStyle }}>{sale.cashier_name || sale.username || "—"}</td>
                  <td style={S.td}>
                    <button style={S.expandBtn} onClick={() => toggleExpand(sale.id)}>
                      {items.length} item{items.length !== 1 ? "s" : ""} {isOpen ? "▲" : "▼"}
                    </button>
                    {isOpen && items.length > 0 && (
                      <ul style={S.itemsList}>
                        {items.map((item, idx) => (
                          <li key={idx}>
                            {item.product_name || `Product #${item.product_id}`} × {item.quantity}
                            {" "}— ${fmt(Number(item.unit_price) * Number(item.quantity))}
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                  <td style={{ ...S.td, textAlign: "right", fontWeight: 800, color: invalidated ? "#94a3b8" : "#16a34a", ...textStyle }}>
                    ${fmt(sale.total)}
                  </td>
                  {showActions && (
                    <td style={{ ...S.td, textAlign: "right" }}>
                      {!invalidated && (
                        <button
                          style={{ ...S.invalidateBtn, opacity: acting === sale.id ? 0.6 : 1 }}
                          disabled={acting === sale.id}
                          onClick={() => handleInvalidate(sale)}
                        >
                          {acting === sale.id ? "…" : "Invalidate"}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
          {activeSales.length > 0 && !loading && (
            <tfoot>
              <tr style={{ background: "#f8fafc" }}>
                <td colSpan={showActions ? 4 : 4} style={{ ...S.td, fontWeight: 700, color: "#64748b" }}>
                  Active total ({activeSales.length} sales)
                </td>
                <td style={{ ...S.td, fontWeight: 800, fontSize: 16, color: "#1e293b", textAlign: "right" }}>
                  ${fmt(activeTotal)}
                </td>
                {showActions && <td />}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
