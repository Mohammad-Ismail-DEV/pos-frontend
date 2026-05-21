import { useAtom, useAtomValue } from "jotai";
import { Link } from "react-router-dom";
import { atomUser } from "../../store/atoms";
import { usePermission } from "../../hooks/usePermission";
import CartManager from "../CartManager";

const S = {
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 20px",
    height: 56,
    background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
    boxShadow: "0 2px 12px rgba(79,70,229,0.3)",
    gap: 16,
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    textDecoration: "none",
    flexShrink: 0,
  },
  brandIcon: {
    width: 32,
    height: 32,
    background: "rgba(255,255,255,0.2)",
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
  },
  brandName: {
    fontWeight: 800,
    fontSize: 18,
    color: "#fff",
    letterSpacing: "-0.03em",
  },
  center: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    overflow: "hidden",
    minWidth: 0,
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    flexShrink: 0,
  },
  userBlock: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: 2,
  },
  userName: {
    color: "#fff",
    fontSize: 13,
    fontWeight: 600,
    lineHeight: 1,
  },
  roleBadge: {
    fontSize: 10,
    fontWeight: 700,
    padding: "2px 7px",
    borderRadius: 10,
    color: "#fff",
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  },
  navLink: {
    padding: "5px 12px",
    background: "rgba(255,255,255,0.13)",
    color: "#fff",
    border: "1px solid rgba(255,255,255,0.22)",
    borderRadius: 7,
    fontSize: 13,
    fontWeight: 500,
    textDecoration: "none",
    transition: "background 0.15s",
    whiteSpace: "nowrap",
  },
  logoutBtn: {
    padding: "5px 13px",
    background: "rgba(255,255,255,0.13)",
    color: "#fff",
    border: "1px solid rgba(255,255,255,0.22)",
    borderRadius: 7,
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    transition: "background 0.15s",
    whiteSpace: "nowrap",
  },
};

function Header() {
  const [, setUser] = useAtom(atomUser);
  const user = useAtomValue(atomUser);
  const { can, role } = usePermission();

  const logout = () => setUser({});

  return (
    <header style={S.header}>
      {/* Brand */}
      <Link to="/" style={S.brand}>
        <div style={S.brandIcon}>🏪</div>
        <span style={S.brandName}>POS</span>
      </Link>

      {/* Cart tabs – center */}
      <div style={S.center}>
        <CartManager />
      </div>

      {/* User info + nav links */}
      <div style={S.right}>
        <div style={S.userBlock}>
          <span style={S.userName}>{user.displayName || user.username}</span>
          {role && (
            <span
              style={{
                ...S.roleBadge,
                background: role.color || "#64748b",
              }}
            >
              {role.name}
            </span>
          )}
        </div>

        {can("users", "view") && (
          <Link to="/admin/users" style={S.navLink}>
            Users
          </Link>
        )}
        {can("roles", "view") && (
          <Link to="/admin/roles" style={S.navLink}>
            Roles
          </Link>
        )}

        <button style={S.logoutBtn} onClick={logout}>
          Sign out
        </button>
      </div>
    </header>
  );
}

export default Header;
