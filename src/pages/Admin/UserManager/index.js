import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { fetchUsers, updateUserRole, changeUserPassword } from "../../../api/users";
import { fetchRoles } from "../../../api/roles";
import { registerUser } from "../../../api/auth";
import { usePermission } from "../../../hooks/usePermission";

const S = {
  page: {
    minHeight: "calc(100vh - 56px)",
    background: "#f0f2f5",
    padding: 24,
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxSizing: "border-box",
  },
  pageHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  h1: { margin: 0, fontSize: 22, fontWeight: 700, color: "#1e293b" },
  breadcrumb: { fontSize: 13, color: "#94a3b8", marginTop: 4 },
  link: { color: "#4f46e5", textDecoration: "none" },
  card: {
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 1px 6px rgba(0,0,0,0.07)",
    overflow: "hidden",
  },
  tableWrap: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 14 },
  thead: { borderBottom: "2px solid #e2e8f0" },
  th: {
    padding: "12px 20px",
    textAlign: "left",
    fontWeight: 600,
    fontSize: 11,
    color: "#64748b",
    letterSpacing: "0.05em",
    textTransform: "uppercase",
    whiteSpace: "nowrap",
  },
  tr: { borderBottom: "1px solid #f1f5f9", transition: "background 0.1s" },
  td: { padding: "13px 20px", color: "#374151", verticalAlign: "middle" },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 14,
    fontWeight: 700,
    color: "#fff",
    flexShrink: 0,
  },
  userCell: { display: "flex", alignItems: "center", gap: 12 },
  userName: { fontWeight: 600, color: "#1e293b", fontSize: 14 },
  userSub: { fontSize: 12, color: "#94a3b8" },
  select: {
    padding: "6px 10px",
    border: "1.5px solid #e2e8f0",
    borderRadius: 7,
    fontSize: 13,
    color: "#374151",
    background: "#f8fafc",
    cursor: "pointer",
    outline: "none",
    minWidth: 130,
  },
  actionsCell: { display: "flex", alignItems: "center", gap: 8, flexWrap: "nowrap" },
  saveBtn: {
    padding: "5px 12px",
    background: "#4f46e5",
    color: "#fff",
    border: "none",
    borderRadius: 7,
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  pwBtn: {
    padding: "5px 12px",
    background: "none",
    color: "#64748b",
    border: "1.5px solid #e2e8f0",
    borderRadius: 7,
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  btnPrimary: {
    padding: "8px 16px",
    background: "#4f46e5",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  btnSecondary: {
    padding: "8px 16px",
    background: "#f1f5f9",
    color: "#475569",
    border: "1px solid #e2e8f0",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  },
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 200,
  },
  modal: {
    background: "#fff",
    borderRadius: 14,
    padding: "32px 28px",
    width: 380,
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
  },
  modalTitle: { margin: "0 0 6px", fontSize: 18, fontWeight: 700, color: "#1e293b" },
  modalSub: { margin: "0 0 24px", fontSize: 13, color: "#94a3b8" },
  field: { display: "flex", flexDirection: "column", gap: 5, marginBottom: 14 },
  label: { fontSize: 13, fontWeight: 600, color: "#374151" },
  input: {
    padding: "10px 13px",
    border: "1.5px solid #e2e8f0",
    borderRadius: 8,
    fontSize: 14,
    color: "#1e293b",
    background: "#f8fafc",
    outline: "none",
    boxSizing: "border-box",
    width: "100%",
  },
  modalFooter: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 20 },
  errorBox: {
    padding: "9px 13px",
    background: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: 7,
    color: "#dc2626",
    fontSize: 13,
    marginBottom: 14,
  },
  strengthBar: {
    height: 4,
    borderRadius: 4,
    marginTop: 6,
    transition: "width 0.2s, background 0.2s",
  },
  strengthText: { fontSize: 11, marginTop: 4 },
  emptyState: { padding: 48, textAlign: "center", color: "#94a3b8" },
  loadingState: { padding: 32, textAlign: "center", color: "#94a3b8" },
  denied: {
    display: "flex", flexDirection: "column", alignItems: "center",
    justifyContent: "center", minHeight: "calc(100vh - 56px)", color: "#94a3b8", gap: 8,
  },
};

const AVATAR_COLORS = ["#4f46e5","#7c3aed","#db2777","#dc2626","#059669","#0891b2","#d97706"];
const getAvatarColor = (id) => AVATAR_COLORS[id % AVATAR_COLORS.length];

// Password strength: 0–4
function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 8)  score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw))   score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}
const STRENGTH_COLORS = ["#ef4444","#f97316","#eab308","#22c55e"];
const STRENGTH_LABELS = ["Weak","Fair","Good","Strong"];

// ── Change Password Modal ────────────────────────────────────────────────────
function ChangePasswordModal({ user, onClose }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const strength = passwordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setLoading(true);
    setError("");
    const result = await changeUserPassword(user.id, password);
    if (result?.success) {
      toast.success(`Password updated for ${user.display_name || user.username}.`);
      onClose();
    } else {
      setError("Failed to update password. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={(e) => e.stopPropagation()}>
        <h2 style={S.modalTitle}>Change Password</h2>
        <p style={S.modalSub}>
          Setting new password for <strong>{user.display_name || user.username}</strong>
        </p>

        <form onSubmit={handleSubmit}>
          {error && <div style={S.errorBox}>{error}</div>}

          <div style={S.field}>
            <label style={S.label}>New Password</label>
            <input
              style={S.input}
              type="password"
              placeholder="Min. 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
            {password.length > 0 && (
              <>
                <div style={{
                  ...S.strengthBar,
                  width: `${(strength / 4) * 100}%`,
                  background: STRENGTH_COLORS[strength - 1] || "#e2e8f0",
                }} />
                <span style={{ ...S.strengthText, color: STRENGTH_COLORS[strength - 1] || "#94a3b8" }}>
                  {strength > 0 ? STRENGTH_LABELS[strength - 1] : "Too short"}
                </span>
              </>
            )}
          </div>

          <div style={S.field}>
            <label style={S.label}>Confirm Password</label>
            <input
              style={{
                ...S.input,
                borderColor: confirm && confirm !== password ? "#fca5a5" : "#e2e8f0",
              }}
              type="password"
              placeholder="Re-enter password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>

          <div style={S.modalFooter}>
            <button type="button" style={S.btnSecondary} onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button
              type="submit"
              style={{ ...S.btnPrimary, opacity: loading ? 0.7 : 1, cursor: loading ? "default" : "pointer" }}
              disabled={loading}
            >
              {loading ? "Saving…" : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── New User Modal ───────────────────────────────────────────────────────────
function NewUserModal({ roles, onClose, onCreated }) {
  const [form, setForm]   = useState({ username: "", display_name: "", password: "", role: roles[0]?.id || "" });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password || !form.role) {
      setError("Username, password, and role are required.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    setError("");
    const result = await registerUser(form);
    if (result) {
      toast.success(`User "${form.display_name || form.username}" created.`);
      onCreated();
      onClose();
    } else {
      setError("Failed to create user. Username may already be taken.");
    }
    setLoading(false);
  };

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={(e) => e.stopPropagation()}>
        <h2 style={S.modalTitle}>New User</h2>
        <p style={S.modalSub}>Fill in the details to create a new account.</p>
        <form onSubmit={handleSubmit}>
          {error && <div style={S.errorBox}>{error}</div>}
          <div style={S.field}>
            <label style={S.label}>Username *</label>
            <input style={S.input} value={form.username} onChange={(e) => set("username", e.target.value)} placeholder="johndoe" autoFocus />
          </div>
          <div style={S.field}>
            <label style={S.label}>Display Name</label>
            <input style={S.input} value={form.display_name} onChange={(e) => set("display_name", e.target.value)} placeholder="John Doe" />
          </div>
          <div style={S.field}>
            <label style={S.label}>Password *</label>
            <input style={S.input} type="password" value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="Min. 8 characters" />
          </div>
          <div style={S.field}>
            <label style={S.label}>Role *</label>
            <select style={S.select} value={form.role} onChange={(e) => set("role", e.target.value)}>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
          <div style={S.modalFooter}>
            <button type="button" style={S.btnSecondary} onClick={onClose}>Cancel</button>
            <button type="submit" style={{ ...S.btnPrimary, opacity: loading ? 0.7 : 1 }} disabled={loading}>
              {loading ? "Creating…" : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────
function UserManager() {
  const { can } = usePermission();

  const [roles, setRoles]         = useState([]);
  const [users, setUsers]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [pendingRoles, setPendingRoles] = useState({});
  const [saving, setSaving]       = useState({});
  const [showNew, setShowNew]     = useState(false);
  const [pwUser, setPwUser]       = useState(null); // user whose password is being changed

  const loadData = useCallback(async () => {
    setLoading(true);
    const [rolesRes, usersRes] = await Promise.all([fetchRoles(), fetchUsers()]);

    const roleList = Array.isArray(rolesRes) ? rolesRes : rolesRes?.data || [];
    setRoles(roleList);

    const userList = Array.isArray(usersRes) ? usersRes : usersRes?.data || [];
    setUsers(userList);

    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  if (!can("users", "view")) {
    return (
      <div style={S.denied}>
        <h2 style={{ margin: 0 }}>Access Denied</h2>
        <p>You don't have permission to manage users.</p>
        <Link to="/" style={S.link}>Go home</Link>
      </div>
    );
  }

  const getPendingRole = (user) =>
    pendingRoles[user.id] !== undefined ? pendingRoles[user.id] : user.role;

  const handleRoleChange = (userId, roleId) =>
    setPendingRoles((p) => ({ ...p, [userId]: roleId }));

  const handleSaveRole = async (user) => {
    const newRole = getPendingRole(user);
    if (newRole === user.role) return;
    setSaving((p) => ({ ...p, [user.id]: true }));
    const result = await updateUserRole(user.id, newRole);
    if (result !== undefined) {
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role: newRole } : u)));
      setPendingRoles((p) => { const n = { ...p }; delete n[user.id]; return n; });
      toast.success(`Role updated for ${user.display_name || user.username}.`);
    }
    setSaving((p) => ({ ...p, [user.id]: false }));
  };

  const roleMap = Object.fromEntries(roles.map((r) => [r.id, r]));

  return (
    <div style={S.page}>
      {/* Modals */}
      {showNew && (
        <NewUserModal roles={roles} onClose={() => setShowNew(false)} onCreated={loadData} />
      )}
      {pwUser && (
        <ChangePasswordModal user={pwUser} onClose={() => setPwUser(null)} />
      )}

      {/* Header */}
      <div style={S.pageHeader}>
        <div>
          <h1 style={S.h1}>User Manager</h1>
          <div style={S.breadcrumb}>
            <Link to="/" style={S.link}>Home</Link>
            {" / "}
            <Link to="/admin/roles" style={S.link}>Roles</Link>
            {" / Users"}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={S.btnSecondary} onClick={loadData}>Refresh</button>
          {can("users", "add") && (
            <button style={S.btnPrimary} onClick={() => setShowNew(true)}>+ New User</button>
          )}
        </div>
      </div>

      {/* Table */}
      <div style={S.card}>
        <div style={S.tableWrap}>
          {loading ? (
            <div style={S.loadingState}>Loading…</div>
          ) : users.length === 0 ? (
            <div style={S.emptyState}>
              <p>No users found.</p>
              <p style={{ fontSize: 12 }}>Make sure <code>/api/users</code> is implemented in the backend.</p>
            </div>
          ) : (
            <table style={S.table}>
              <thead style={S.thead}>
                <tr>
                  <th style={S.th}>User</th>
                  <th style={S.th}>Username</th>
                  <th style={S.th}>Role</th>
                  {can("users", "edit") && <th style={S.th}>Assign Role</th>}
                  {can("users", "edit") && <th style={S.th}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const pendingRole = getPendingRole(user);
                  const role = roleMap[pendingRole] || roleMap[user.role];
                  const isDirty = pendingRoles[user.id] !== undefined && pendingRoles[user.id] !== user.role;
                  const isSaving = saving[user.id];

                  return (
                    <tr key={user.id} style={S.tr}>
                      {/* Avatar + name */}
                      <td style={S.td}>
                        <div style={S.userCell}>
                          <div style={{ ...S.avatar, background: getAvatarColor(user.id) }}>
                            {(user.display_name || user.username || "?")[0].toUpperCase()}
                          </div>
                          <div>
                            <div style={S.userName}>{user.display_name || user.username}</div>
                            <div style={S.userSub}>ID #{user.id}</div>
                          </div>
                        </div>
                      </td>

                      {/* Username */}
                      <td style={{ ...S.td, color: "#64748b", fontFamily: "monospace", fontSize: 13 }}>
                        @{user.username}
                      </td>

                      {/* Current role badge */}
                      <td style={S.td}>
                        {role ? (
                          <span style={{
                            padding: "3px 10px",
                            borderRadius: 10,
                            fontSize: 12,
                            fontWeight: 700,
                            color: "#fff",
                            background: role.color || "#64748b",
                          }}>
                            {role.name}
                          </span>
                        ) : (
                          <span style={{ color: "#94a3b8" }}>{user.role || "—"}</span>
                        )}
                      </td>

                      {/* Role selector */}
                      {can("users", "edit") && (
                        <td style={S.td}>
                          <select
                            style={{ ...S.select, borderColor: isDirty ? "#4f46e5" : "#e2e8f0" }}
                            value={pendingRole}
                            onChange={(e) => handleRoleChange(user.id, e.target.value)}
                            disabled={isSaving}
                          >
                            {roles.map((r) => (
                              <option key={r.id} value={r.id}>{r.name}</option>
                            ))}
                          </select>
                        </td>
                      )}

                      {/* Action buttons */}
                      {can("users", "edit") && (
                        <td style={S.td}>
                          <div style={S.actionsCell}>
                            <button
                              style={{
                                ...S.saveBtn,
                                opacity: isDirty && !isSaving ? 1 : 0.35,
                                cursor: isDirty && !isSaving ? "pointer" : "default",
                              }}
                              onClick={() => handleSaveRole(user)}
                              disabled={!isDirty || isSaving}
                            >
                              {isSaving ? "Saving…" : "Save Role"}
                            </button>

                            <button
                              style={S.pwBtn}
                              onClick={() => setPwUser(user)}
                              title="Change password"
                            >
                              🔑 Password
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserManager;
