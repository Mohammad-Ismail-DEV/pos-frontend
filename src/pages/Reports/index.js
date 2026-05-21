import { useState, useEffect } from "react";
import { useAtom } from "jotai";
import { fetchDailyReport } from "../../api/reports";
import { atomReportsDate } from "../../store/atoms";

function localDateStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function fmt(n) {
  return Number(n || 0).toFixed(2);
}

const S = {
  page: { padding: "28px 32px", maxWidth: 1000, margin: "0 auto" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 12 },
  title: { fontSize: 22, fontWeight: 800, color: "#1e293b", margin: 0 },
  datePicker: { display: "flex", alignItems: "center", gap: 10 },
  dateInput: { padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, outline: "none", color: "#1e293b", background: "#f8fafc" },
  fetchBtn: { padding: "8px 18px", background: "#4f46e5", color: "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer" },
  cards: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 16, marginBottom: 28 },
  card: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 4 },
  cardLabel: { fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.07em" },
  cardValue: { fontSize: 28, fontWeight: 800 },
  section: { marginBottom: 28 },
  sectionTitle: { fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 12 },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { textAlign: "left", padding: "9px 14px", fontSize: 12, fontWeight: 700, color: "#64748b", borderBottom: "2px solid #e2e8f0", textTransform: "uppercase", letterSpacing: "0.05em" },
  td: { padding: "10px 14px", fontSize: 14, color: "#1e293b", borderBottom: "1px solid #f1f5f9" },
};

export default function Reports() {
  const [date, setDate] = useAtom(atomReportsDate);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = async (d) => {
    setLoading(true);
    setError(null);
    const data = await fetchDailyReport(d);
    if (!data) {
      setError("Failed to load report. Check your permissions or try again.");
      setReport(null);
    } else if (data?.error) {
      setError(data.error);
      setReport(null);
    } else {
      setReport(data);
    }
    setLoading(false);
  };

  useEffect(() => { load(date); }, []);

  const summaryCards = report
    ? [
        { label: "Total Sales", value: report.total_sales ?? 0, color: "#4f46e5" },
        { label: "Revenue", value: `$${fmt(report.total_revenue)}`, color: "#16a34a" },
        { label: "Cost of Goods", value: `$${fmt(report.total_cost)}`, color: "#dc2626" },
        { label: "Gross Profit", value: `$${fmt(report.gross_profit)}`, color: report.gross_profit >= 0 ? "#0ea5e9" : "#dc2626" },
        { label: "Margin", value: `${fmt(report.margin_pct)}%`, color: "#f59e0b" },
        { label: "Items Sold", value: report.total_items ?? 0, color: "#64748b" },
      ]
    : [];

  const topProducts = report?.top_products || [];
  const salesByHour = report?.sales_by_hour || [];

  return (
    <div style={S.page}>
      <div style={S.header}>
        <h1 style={S.title}>Daily Report</h1>
        <div style={S.datePicker}>
          <input
            type="date"
            style={S.dateInput}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <button style={S.fetchBtn} onClick={() => load(date)}>Generate</button>
        </div>
      </div>

      {loading && (
        <div style={{ textAlign: "center", color: "#94a3b8", padding: 48, fontSize: 15 }}>Generating report…</div>
      )}

      {error && !loading && (
        <div style={{ background: "#fee2e2", color: "#dc2626", padding: "14px 18px", borderRadius: 10, marginBottom: 20 }}>{error}</div>
      )}

      {!loading && report && (
        <>
          <div style={S.cards}>
            {summaryCards.map((c) => (
              <div key={c.label} style={S.card}>
                <span style={S.cardLabel}>{c.label}</span>
                <span style={{ ...S.cardValue, color: c.color }}>{c.value}</span>
              </div>
            ))}
          </div>

          {topProducts.length > 0 && (
            <div style={S.section}>
              <div style={S.sectionTitle}>Top Products</div>
              <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden" }}>
                <table style={S.table}>
                  <thead>
                    <tr style={{ background: "#f8fafc" }}>
                      <th style={S.th}>#</th>
                      <th style={S.th}>Product</th>
                      <th style={S.th}>Qty</th>
                      <th style={{ ...S.th, textAlign: "right" }}>Revenue</th>
                      <th style={{ ...S.th, textAlign: "right" }}>Cost</th>
                      <th style={{ ...S.th, textAlign: "right" }}>Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.map((p, idx) => (
                      <tr key={p.product_id || idx}
                        onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"}
                        onMouseLeave={(e) => e.currentTarget.style.background = ""}>
                        <td style={{ ...S.td, color: "#94a3b8", fontWeight: 700, width: 40 }}>{idx + 1}</td>
                        <td style={{ ...S.td, fontWeight: 600 }}>{p.name}</td>
                        <td style={S.td}>{p.quantity}</td>
                        <td style={{ ...S.td, textAlign: "right", color: "#16a34a", fontWeight: 600 }}>${fmt(p.revenue)}</td>
                        <td style={{ ...S.td, textAlign: "right", color: "#dc2626", fontWeight: 600 }}>${fmt(p.cost)}</td>
                        <td style={{ ...S.td, textAlign: "right", fontWeight: 700, color: p.profit >= 0 ? "#0ea5e9" : "#dc2626" }}>${fmt(p.profit)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {salesByHour.length > 0 && (
            <div style={S.section}>
              <div style={S.sectionTitle}>Sales by Hour</div>
              <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden" }}>
                <table style={S.table}>
                  <thead>
                    <tr style={{ background: "#f8fafc" }}>
                      <th style={S.th}>Hour</th>
                      <th style={S.th}>Transactions</th>
                      <th style={{ ...S.th, textAlign: "right" }}>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {salesByHour.map((h, idx) => (
                      <tr key={idx}
                        onMouseEnter={(e) => e.currentTarget.style.background = "#f8fafc"}
                        onMouseLeave={(e) => e.currentTarget.style.background = ""}>
                        <td style={{ ...S.td, fontWeight: 600 }}>{String(h.hour).padStart(2, "0")}:00</td>
                        <td style={S.td}>{h.count}</td>
                        <td style={{ ...S.td, textAlign: "right", fontWeight: 700, color: "#4f46e5" }}>${fmt(h.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {topProducts.length === 0 && salesByHour.length === 0 && (
            <div style={{ textAlign: "center", color: "#94a3b8", padding: 48, fontSize: 15 }}>
              No sales recorded for {date}.
            </div>
          )}
        </>
      )}
    </div>
  );
}
