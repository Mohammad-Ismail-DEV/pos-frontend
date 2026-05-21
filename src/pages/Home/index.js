import { useState, useEffect } from "react";
import { fetchProducts } from "../../api/products";
import { useCarts } from "../../hooks/useCarts";
import CartPanel from "../../components/CartPanel";

const S = {
  page: {
    display: "flex",
    height: "100vh",
    overflow: "hidden",
    background: "#f8fafc",
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  toolbar: {
    padding: "16px 20px 12px",
    borderBottom: "1px solid #e2e8f0",
    background: "#fff",
    display: "flex",
    alignItems: "center",
    gap: 12,
    flexShrink: 0,
  },
  searchWrap: {
    flex: 1,
    position: "relative",
  },
  searchIcon: {
    position: "absolute",
    left: 10,
    top: "50%",
    transform: "translateY(-50%)",
    color: "#94a3b8",
    fontSize: 15,
    pointerEvents: "none",
  },
  searchInput: {
    width: "100%",
    padding: "9px 12px 9px 34px",
    border: "1px solid #e2e8f0",
    borderRadius: 8,
    fontSize: 14,
    outline: "none",
    background: "#f8fafc",
    boxSizing: "border-box",
    color: "#1e293b",
  },
  categoryBar: {
    display: "flex",
    gap: 6,
    overflowX: "auto",
    scrollbarWidth: "none",
    flexShrink: 0,
  },
  catBtn: {
    padding: "6px 14px",
    borderRadius: 20,
    border: "1.5px solid #e2e8f0",
    background: "#fff",
    color: "#64748b",
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "all 0.12s",
  },
  catBtnActive: {
    background: "#4f46e5",
    color: "#fff",
    border: "1.5px solid #4f46e5",
  },
  grid: {
    flex: 1,
    overflowY: "auto",
    padding: "16px 20px",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
    gap: 12,
    alignContent: "start",
  },
  card: {
    background: "#fff",
    border: "1.5px solid #e2e8f0",
    borderRadius: 12,
    padding: "14px 12px",
    cursor: "pointer",
    transition: "box-shadow 0.12s, border-color 0.12s, transform 0.08s",
    display: "flex",
    flexDirection: "column",
    gap: 6,
    userSelect: "none",
  },
  cardDisabled: {
    opacity: 0.5,
    cursor: "not-allowed",
    filter: "grayscale(0.4)",
  },
  cardIcon: {
    fontSize: 32,
    lineHeight: 1,
    marginBottom: 2,
  },
  cardName: {
    fontSize: 13,
    fontWeight: 700,
    color: "#1e293b",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  cardPrice: {
    fontSize: 14,
    fontWeight: 800,
    color: "#4f46e5",
  },
  stockBadge: {
    display: "inline-block",
    fontSize: 10,
    fontWeight: 700,
    padding: "2px 7px",
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  emptyState: {
    gridColumn: "1 / -1",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 48,
    color: "#94a3b8",
    textAlign: "center",
  },
};

function stockStyle(qty) {
  if (qty <= 0) return { background: "#fee2e2", color: "#dc2626" };
  if (qty <= 5) return { background: "#fef3c7", color: "#d97706" };
  return { background: "#dcfce7", color: "#16a34a" };
}

function stockLabel(qty) {
  if (qty <= 0) return "Out of stock";
  if (qty <= 5) return `Low: ${qty}`;
  return `In stock: ${qty}`;
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const { carts, activeCart, activeCartId, createCart, updateItems } = useCarts();

  useEffect(() => {
    fetchProducts().then((data) => {
      if (Array.isArray(data)) setProducts(data);
      setLoading(false);
    });
  }, []);

  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))];

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "All" || p.category === category;
    return matchSearch && matchCat;
  });

  const addToCart = (product) => {
    if (product.quantity <= 0) return;

    let targetCart = activeCart;
    if (!targetCart) {
      targetCart = createCart();
    }

    const currentItems = targetCart.items || [];
    const existing = currentItems.find((i) => i.productId === product.id);
    let nextItems;
    if (existing) {
      nextItems = currentItems.map((i) =>
        i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
      );
    } else {
      nextItems = [
        ...currentItems,
        {
          productId: product.id,
          name: product.name,
          price: parseFloat(product.price),
          quantity: 1,
        },
      ];
    }
    updateItems(targetCart.id, nextItems);
  };

  return (
    <div style={S.page}>
      <div style={S.main}>
        {/* Toolbar */}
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
          <div style={S.categoryBar}>
            {categories.map((cat) => (
              <button
                key={cat}
                style={{ ...S.catBtn, ...(category === cat ? S.catBtnActive : {}) }}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product grid */}
        <div style={S.grid}>
          {loading && (
            <div style={S.emptyState}>
              <span style={{ fontSize: 32 }}>⏳</span>
              <p style={{ margin: 0 }}>Loading products…</p>
            </div>
          )}
          {!loading && filtered.length === 0 && (
            <div style={S.emptyState}>
              <span style={{ fontSize: 40 }}>📦</span>
              <p style={{ margin: 0, fontWeight: 600, color: "#64748b" }}>No products found</p>
              <p style={{ margin: 0, fontSize: 13 }}>Try a different search or category</p>
            </div>
          )}
          {!loading &&
            filtered.map((product) => {
              const outOfStock = product.quantity <= 0;
              return (
                <div
                  key={product.id}
                  style={{ ...S.card, ...(outOfStock ? S.cardDisabled : {}) }}
                  onClick={() => addToCart(product)}
                  onMouseEnter={(e) => {
                    if (!outOfStock) {
                      e.currentTarget.style.boxShadow = "0 4px 16px rgba(79,70,229,0.13)";
                      e.currentTarget.style.borderColor = "#4f46e5";
                      e.currentTarget.style.transform = "translateY(-2px)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = "";
                    e.currentTarget.style.borderColor = "#e2e8f0";
                    e.currentTarget.style.transform = "";
                  }}
                  title={outOfStock ? "Out of stock" : `Add ${product.name} to cart`}
                >
                  <div style={S.cardIcon}>
                    {product.category === "Beverages" ? "🥤" :
                     product.category === "Food" ? "🍔" :
                     product.category === "Electronics" ? "⚡" :
                     "📦"}
                  </div>
                  <div style={S.cardName}>{product.name}</div>
                  <div style={S.cardPrice}>${parseFloat(product.price || 0).toFixed(2)}</div>
                  <span style={{ ...S.stockBadge, ...stockStyle(product.quantity) }}>
                    {stockLabel(product.quantity)}
                  </span>
                </div>
              );
            })}
        </div>
      </div>

      <CartPanel />
    </div>
  );
}
