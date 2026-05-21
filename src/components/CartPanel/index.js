import { useRef, useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useCarts } from "../../hooks/useCarts";
import { createSale } from "../../api/sales";

const S = {
  panel: {
    width: 340,
    minWidth: 340,
    height: "100vh",
    background: "#fff",
    borderLeft: "1px solid #e2e8f0",
    display: "flex",
    flexDirection: "column",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  // ── Cart tabs bar ──
  tabsOuter: {
    display: "flex",
    alignItems: "flex-end",
    borderBottom: "1px solid #f1f5f9",
    flexShrink: 0,
    padding: "10px 0 0",
    overflow: "hidden",
  },
  tabsScroll: {
    flex: "1 1 0%",
    display: "flex",
    alignItems: "flex-end",
    gap: 4,
    paddingLeft: 12,
    overflowX: "auto",
    overflowY: "hidden",
    scrollbarWidth: "thin",
    minWidth: 0,
  },
  addTabWrap: {
    flexShrink: 0,
    padding: "0 8px 2px",
    borderLeft: "1px solid #f1f5f9",
  },
  tab: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    padding: "6px 10px",
    borderRadius: "7px 7px 0 0",
    fontSize: 12,
    fontWeight: 500,
    cursor: "pointer",
    whiteSpace: "nowrap",
    userSelect: "none",
    border: "1px solid transparent",
    borderBottom: "none",
    transition: "all 0.12s",
    maxWidth: 120,
    flexShrink: 0,
  },
  tabActive: {
    background: "#fff",
    color: "#4f46e5",
    border: "1px solid #e2e8f0",
    borderBottom: "1px solid #fff",
    marginBottom: -1,
  },
  tabInactive: {
    background: "#f8fafc",
    color: "#64748b",
  },
  tabName: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    flex: 1,
  },
  tabInput: {
    border: "none",
    outline: "none",
    fontSize: 12,
    fontWeight: 600,
    color: "#4f46e5",
    background: "transparent",
    width: 80,
    padding: 0,
  },
  tabDel: {
    background: "none",
    border: "none",
    color: "inherit",
    opacity: 0.4,
    cursor: "pointer",
    fontSize: 11,
    padding: 0,
    lineHeight: 1,
  },
  addTabBtn: {
    padding: "5px 8px",
    background: "none",
    border: "none",
    color: "#94a3b8",
    cursor: "pointer",
    fontSize: 18,
    lineHeight: 1,
    borderRadius: 6,
  },
  // ── Empty state ──
  empty: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    color: "#94a3b8",
    padding: 24,
    textAlign: "center",
  },
  emptyIcon: { fontSize: 48, lineHeight: 1 },
  emptyTitle: { fontSize: 16, fontWeight: 600, color: "#64748b", margin: 0 },
  emptyText: { fontSize: 13, margin: 0 },
  createCartBtn: {
    marginTop: 4,
    padding: "9px 20px",
    background: "#4f46e5",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  // ── Items list ──
  itemsList: {
    flex: 1,
    overflowY: "auto",
    padding: "8px 0",
  },
  item: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "8px 14px",
    borderBottom: "1px solid #f8fafc",
  },
  itemInfo: { flex: 1, minWidth: 0 },
  itemName: {
    fontSize: 13,
    fontWeight: 600,
    color: "#1e293b",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  itemPrice: { fontSize: 12, color: "#64748b" },
  qtyControl: { display: "flex", alignItems: "center", gap: 6, flexShrink: 0 },
  qtyBtn: {
    width: 24,
    height: 24,
    borderRadius: 6,
    border: "1.5px solid #e2e8f0",
    background: "#f8fafc",
    color: "#374151",
    cursor: "pointer",
    fontSize: 14,
    lineHeight: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    padding: 0,
  },
  qtyVal: { fontSize: 13, fontWeight: 700, color: "#1e293b", minWidth: 20, textAlign: "center" },
  itemTotal: { fontSize: 13, fontWeight: 700, color: "#1e293b", minWidth: 52, textAlign: "right", flexShrink: 0 },
  removeBtn: {
    background: "none",
    border: "none",
    color: "#94a3b8",
    cursor: "pointer",
    fontSize: 14,
    padding: "0 0 0 4px",
    lineHeight: 1,
  },
  // ── Totals ──
  totals: {
    borderTop: "1px solid #e2e8f0",
    padding: "12px 14px",
    display: "flex",
    flexDirection: "column",
    gap: 6,
    flexShrink: 0,
  },
  totalRow: { display: "flex", justifyContent: "space-between", fontSize: 13, color: "#64748b" },
  grandRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 18,
    fontWeight: 800,
    color: "#1e293b",
    paddingTop: 6,
    borderTop: "1px solid #f1f5f9",
    marginTop: 2,
  },
  // ── Footer buttons ──
  footer: {
    padding: "12px 14px",
    borderTop: "1px solid #e2e8f0",
    display: "flex",
    gap: 8,
    flexShrink: 0,
  },
  clearBtn: {
    flex: 1,
    padding: "11px",
    background: "#f1f5f9",
    color: "#64748b",
    border: "none",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  checkoutBtn: {
    flex: 2,
    padding: "11px",
    background: "#4f46e5",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 700,
    cursor: "pointer",
  },
};

function fmt(n) {
  return Number(n || 0).toFixed(2);
}

function CartPanel() {
  const { carts, activeCart, activeCartId, createCart, deleteCart, renameCart, switchCart, updateItems, clearCart } = useCarts();
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);
  const inputRef = useRef(null);
  const tabsScrollRef = useRef(null);

  useEffect(() => {
    if (editingId && inputRef.current) inputRef.current.focus();
  }, [editingId]);

  // Scroll active tab into view whenever activeCartId changes
  useEffect(() => {
    if (!tabsScrollRef.current) return;
    const activeEl = tabsScrollRef.current.querySelector("[data-active='true']");
    if (activeEl) activeEl.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [activeCartId, carts.length]);

  const effectiveActiveId = activeCartId || carts[0]?.id;
  const displayCart = carts.find((c) => c.id === effectiveActiveId) || null;
  const items = displayCart?.items || [];
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

  // ── Tab editing ──
  const startEdit = (cart, e) => {
    e.stopPropagation();
    setEditingId(cart.id);
    setEditingName(cart.name);
  };
  const commitEdit = () => {
    if (editingId) renameCart(editingId, editingName || "Cart");
    setEditingId(null);
  };
  const onTabKeyDown = (e) => {
    if (e.key === "Enter") commitEdit();
    if (e.key === "Escape") setEditingId(null);
  };

  // ── Item controls ──
  const changeQty = (productId, delta) => {
    const next = items
      .map((i) => i.productId === productId ? { ...i, quantity: i.quantity + delta } : i)
      .filter((i) => i.quantity > 0);
    updateItems(displayCart.id, next);
  };

  const removeItem = (productId) => {
    updateItems(displayCart.id, items.filter((i) => i.productId !== productId));
  };

  // ── Add cart ──
  const handleAddCart = () => {
    const cart = createCart();
    // Scroll to the new tab after state settles
    setTimeout(() => {
      if (!tabsScrollRef.current) return;
      const activeEl = tabsScrollRef.current.querySelector("[data-active='true']");
      if (activeEl) activeEl.scrollIntoView({ inline: "nearest", block: "nearest" });
    }, 50);
  };

  // ── Checkout ──
  const handleCheckout = async () => {
    if (!displayCart || items.length === 0) return;
    setCheckingOut(true);
    const result = await createSale({
      items: items.map((i) => ({
        product_id: i.productId,
        quantity: i.quantity,
        unit_price: i.price,
      })),
      invoice_number: `INV-${Date.now()}`,
    });
    if (result?.success) {
      toast.success(`Sale complete! Invoice: ${result.invoice_number} — $${fmt(result.total)}`);
      clearCart(displayCart.id);
    }
    setCheckingOut(false);
  };

  return (
    <div style={S.panel}>
      {/* Cart tabs */}
      <div style={S.tabsOuter}>
        <div
          ref={tabsScrollRef}
          style={S.tabsScroll}
          onWheel={(e) => {
            if (e.deltaY !== 0 && tabsScrollRef.current) {
              e.preventDefault();
              tabsScrollRef.current.scrollLeft += e.deltaY;
            }
          }}
        >
          {carts.map((cart) => {
            const isActive = cart.id === effectiveActiveId;
            const isEditing = editingId === cart.id;
            return (
              <div
                key={cart.id}
                data-active={isActive ? "true" : "false"}
                style={{ ...S.tab, ...(isActive ? S.tabActive : S.tabInactive) }}
                onClick={() => !isEditing && switchCart(cart.id)}
                onDoubleClick={(e) => startEdit(cart, e)}
                title="Double-click to rename"
              >
                {isEditing ? (
                  <input
                    ref={inputRef}
                    style={S.tabInput}
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={commitEdit}
                    onKeyDown={onTabKeyDown}
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <span style={S.tabName}>{cart.name}</span>
                )}
                {!isEditing && (
                  <button
                    style={S.tabDel}
                    onClick={(e) => { e.stopPropagation(); deleteCart(cart.id); }}
                    title="Close cart"
                  >✕</button>
                )}
              </div>
            );
          })}
        </div>
        <div style={S.addTabWrap}>
          <button style={S.addTabBtn} onClick={handleAddCart} title="New cart">＋</button>
        </div>
      </div>

      {/* No cart at all */}
      {carts.length === 0 && (
        <div style={S.empty}>
          <div style={S.emptyIcon}>🛒</div>
          <p style={S.emptyTitle}>No carts open</p>
          <p style={S.emptyText}>Create a cart to start adding items.</p>
          <button style={S.createCartBtn} onClick={() => createCart("Cart 1")}>
            + New Cart
          </button>
        </div>
      )}

      {/* Cart exists but is empty */}
      {displayCart && items.length === 0 && (
        <div style={S.empty}>
          <div style={S.emptyIcon}>🧺</div>
          <p style={S.emptyTitle}>Cart is empty</p>
          <p style={S.emptyText}>Click a product on the left to add it here.</p>
        </div>
      )}

      {/* Items */}
      {displayCart && items.length > 0 && (
        <>
          <div style={S.itemsList}>
            {items.map((item) => (
              <div key={item.productId} style={S.item}>
                <div style={S.itemInfo}>
                  <div style={S.itemName}>{item.name}</div>
                  <div style={S.itemPrice}>${fmt(item.price)} each</div>
                </div>
                <div style={S.qtyControl}>
                  <button style={S.qtyBtn} onClick={() => changeQty(item.productId, -1)}>−</button>
                  <span style={S.qtyVal}>{item.quantity}</span>
                  <button style={S.qtyBtn} onClick={() => changeQty(item.productId, 1)}>+</button>
                </div>
                <div style={S.itemTotal}>${fmt(item.price * item.quantity)}</div>
                <button style={S.removeBtn} onClick={() => removeItem(item.productId)}>✕</button>
              </div>
            ))}
          </div>

          <div style={S.totals}>
            <div style={S.totalRow}>
              <span>{items.length} item{items.length !== 1 ? "s" : ""}</span>
              <span>${fmt(subtotal)}</span>
            </div>
            <div style={S.grandRow}>
              <span>Total</span>
              <span>${fmt(subtotal)}</span>
            </div>
          </div>

          <div style={S.footer}>
            <button style={S.clearBtn} onClick={() => clearCart(displayCart.id)}>
              Clear
            </button>
            <button
              style={{ ...S.checkoutBtn, opacity: checkingOut ? 0.7 : 1 }}
              onClick={handleCheckout}
              disabled={checkingOut}
            >
              {checkingOut ? "Processing…" : "Checkout →"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default CartPanel;
