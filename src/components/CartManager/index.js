import { useRef, useState, useEffect } from "react";
import { useCarts } from "../../hooks/useCarts";

const S = {
  wrap: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    overflowX: "auto",
    scrollbarWidth: "none",
    msOverflowStyle: "none",
    maxWidth: 580,
    padding: "2px 0",
  },
  tab: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "5px 12px",
    borderRadius: 7,
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: "nowrap",
    border: "1.5px solid transparent",
    transition: "all 0.15s",
    userSelect: "none",
    maxWidth: 160,
    flexShrink: 0,
  },
  tabActive: {
    background: "#fff",
    color: "#4f46e5",
    border: "1.5px solid #c7d2fe",
    boxShadow: "0 1px 6px rgba(79,70,229,0.15)",
  },
  tabInactive: {
    background: "rgba(255,255,255,0.12)",
    color: "rgba(255,255,255,0.8)",
  },
  tabName: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    flex: 1,
    minWidth: 0,
  },
  nameInput: {
    background: "transparent",
    border: "none",
    borderBottom: "1.5px solid currentColor",
    outline: "none",
    fontSize: 13,
    fontWeight: 600,
    color: "inherit",
    width: 90,
    padding: "0 1px",
    minWidth: 0,
  },
  badge: {
    fontSize: 10,
    fontWeight: 700,
    padding: "1px 5px",
    borderRadius: 8,
    background: "rgba(79,70,229,0.12)",
    color: "#4f46e5",
    flexShrink: 0,
  },
  badgeInactive: {
    background: "rgba(255,255,255,0.2)",
    color: "rgba(255,255,255,0.9)",
  },
  delBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: "0 0 0 2px",
    fontSize: 12,
    lineHeight: 1,
    color: "inherit",
    opacity: 0.45,
    display: "flex",
    alignItems: "center",
    transition: "opacity 0.1s",
    flexShrink: 0,
  },
  addBtn: {
    padding: "5px 10px",
    background: "rgba(255,255,255,0.15)",
    color: "#fff",
    border: "1.5px solid rgba(255,255,255,0.3)",
    borderRadius: 7,
    cursor: "pointer",
    fontSize: 16,
    lineHeight: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    transition: "background 0.15s",
  },
};

function CartManager() {
  const { carts, activeCartId, createCart, deleteCart, renameCart, switchCart } =
    useCarts();

  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const inputRef = useRef(null);

  // Focus the rename input whenever we start editing
  useEffect(() => {
    if (editingId && inputRef.current) inputRef.current.focus();
  }, [editingId]);

  // Ensure the current user always has at least one cart
  useEffect(() => {
    if (carts.length === 0) createCart("Cart 1");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startEdit = (cart, e) => {
    e?.stopPropagation();
    setEditingId(cart.id);
    setEditingName(cart.name);
  };

  const commitEdit = () => {
    if (editingId) renameCart(editingId, editingName || "Cart");
    setEditingId(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") commitEdit();
    if (e.key === "Escape") setEditingId(null);
  };

  const handleNewCart = () => {
    const cart = createCart();
    setEditingId(cart.id);
    setEditingName(cart.name);
  };

  const handleDelete = (e, cartId) => {
    e.stopPropagation();
    deleteCart(cartId);
  };

  const effectiveActiveId = activeCartId || carts[0]?.id;

  return (
    <div style={S.wrap}>
      {carts.map((cart) => {
        const isActive = cart.id === effectiveActiveId;
        const isEditing = editingId === cart.id;
        const count = cart.items?.length || 0;

        return (
          <div
            key={cart.id}
            style={{ ...S.tab, ...(isActive ? S.tabActive : S.tabInactive) }}
            onClick={() => !isEditing && switchCart(cart.id)}
            onDoubleClick={(e) => startEdit(cart, e)}
            title="Double-click to rename"
          >
            {isEditing ? (
              <input
                ref={inputRef}
                style={S.nameInput}
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={handleKeyDown}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span style={S.tabName}>{cart.name}</span>
            )}

            {count > 0 && (
              <span style={{ ...S.badge, ...(isActive ? {} : S.badgeInactive) }}>
                {count}
              </span>
            )}

            {carts.length > 1 && !isEditing && (
              <button
                style={S.delBtn}
                onClick={(e) => handleDelete(e, cart.id)}
                title="Remove cart"
              >
                ✕
              </button>
            )}
          </div>
        );
      })}

      <button style={S.addBtn} onClick={handleNewCart} title="New cart">
        +
      </button>
    </div>
  );
}

export default CartManager;
