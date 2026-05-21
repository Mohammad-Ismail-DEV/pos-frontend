import { NavLink } from "react-router-dom";
import { useAtom, useAtomValue } from "jotai";
import { atomUser } from "../../store/atoms";
import { usePermission } from "../../hooks/usePermission";

const W = 240;

const S = {
  aside: {
    width: W,
    minWidth: W,
    height: "100vh",
    background: "#0f172a",
    display: "flex",
    flexDirection: "column",
    position: "fixed",
    top: 0,
    left: 0,
    zIndex: 50,
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "20px 18px 16px",
    borderBottom: "1px solid rgba(255,255,255,0.07)",
    textDecoration: "none",
  },
  brandIcon: {
    width: 36,
    height: 36,
    background: "#4f46e5",
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
    flexShrink: 0,
  },
  brandName: {
    fontWeight: 800,
    fontSize: 17,
    color: "#fff",
    letterSpacing: "-0.03em",
  },
  nav: {
    flex: 1,
    overflowY: "auto",
    padding: "10px 10px",
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: 700,
    color: "#475569",
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    padding: "12px 10px 4px",
  },
  divider: {
    height: 1,
    background: "rgba(255,255,255,0.07)",
    margin: "8px 0",
  },
  footer: {
    padding: "14px 16px",
    borderTop: "1px solid rgba(255,255,255,0.07)",
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  userRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: "#4f46e5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 13,
    fontWeight: 700,
    color: "#fff",
    flexShrink: 0,
  },
  userInfo: {
    flex: 1,
    minWidth: 0,
  },
  userName: {
    color: "#e2e8f0",
    fontSize: 13,
    fontWeight: 600,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  roleBadge: {
    fontSize: 10,
    fontWeight: 700,
    color: "#fff",
    padding: "1px 6px",
    borderRadius: 8,
    display: "inline-block",
    marginTop: 2,
  },
  logoutBtn: {
    width: "100%",
    padding: "8px",
    background: "rgba(255,255,255,0.06)",
    color: "#94a3b8",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    transition: "background 0.15s",
    textAlign: "center",
  },
};

const linkBase = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "9px 10px",
  borderRadius: 8,
  fontSize: 14,
  fontWeight: 500,
  textDecoration: "none",
  color: "#94a3b8",
  transition: "background 0.12s, color 0.12s",
};
const linkActive = {
  background: "#4f46e5",
  color: "#fff",
};
const linkHover = {
  background: "rgba(255,255,255,0.07)",
  color: "#e2e8f0",
};

function SideLink({ to, icon, label, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      style={({ isActive }) => ({
        ...linkBase,
        ...(isActive ? linkActive : {}),
      })}
      onMouseEnter={(e) => {
        if (!e.currentTarget.classList.contains("active")) {
          Object.assign(e.currentTarget.style, linkHover);
        }
      }}
      onMouseLeave={(e) => {
        if (!e.currentTarget.getAttribute("aria-current")) {
          Object.assign(e.currentTarget.style, { background: "", color: "#94a3b8" });
        }
      }}
    >
      <span style={{ fontSize: 16, width: 20, textAlign: "center", flexShrink: 0 }}>{icon}</span>
      {label}
    </NavLink>
  );
}

function Sidebar() {
  const [, setUser] = useAtom(atomUser);
  const user = useAtomValue(atomUser);
  const { can, role } = usePermission();

  return (
    <aside style={S.aside}>
      {/* Brand */}
      <NavLink to="/" style={S.brand}>
        <div style={S.brandIcon}>🏪</div>
        <span style={S.brandName}>POS</span>
      </NavLink>

      {/* Navigation */}
      <nav style={S.nav}>
        <SideLink to="/" icon="🛒" label="Point of Sale" end />

        <div style={S.divider} />
        <div style={S.sectionLabel}>Inventory</div>
        {can("products", "view") && (
          <SideLink to="/products" icon="📦" label="Products" />
        )}

        <div style={S.divider} />
        <div style={S.sectionLabel}>Transactions</div>
        {can("sales", "view") && (
          <SideLink to="/sales" icon="💰" label="Sales History" />
        )}
        {can("purchases", "view") && (
          <SideLink to="/purchases" icon="🛒" label="Purchases" />
        )}
        {can("reports", "view") && (
          <SideLink to="/reports" icon="📊" label="Reports" />
        )}

        {(can("users", "view") || can("roles", "view")) && (
          <>
            <div style={S.divider} />
            <div style={S.sectionLabel}>Admin</div>
            {can("users", "view") && (
              <SideLink to="/admin/users" icon="👥" label="Users" />
            )}
            {can("roles", "view") && (
              <SideLink to="/admin/roles" icon="🔐" label="Roles" />
            )}
          </>
        )}
      </nav>

      {/* User footer */}
      <div style={S.footer}>
        <div style={S.userRow}>
          <div style={{ ...S.avatar, background: role?.color || "#4f46e5" }}>
            {(user.displayName || user.username || "?")[0].toUpperCase()}
          </div>
          <div style={S.userInfo}>
            <div style={S.userName}>{user.displayName || user.username}</div>
            {role && (
              <span style={{ ...S.roleBadge, background: role.color || "#64748b" }}>
                {role.name}
              </span>
            )}
          </div>
        </div>
        <button style={S.logoutBtn} onClick={() => setUser({})}>
          Sign out
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
export { W as SIDEBAR_WIDTH };
