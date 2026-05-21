import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { RESOURCES, ACTIONS, RESOURCE_LABELS, ACTION_LABELS } from "../../../store/atoms";
import { usePermission } from "../../../hooks/usePermission";
import { fetchRoles, createRole, updateRole, deleteRole } from "../../../api/roles";

const PRESET_COLORS = [
  "#4f46e5", "#7c3aed", "#db2777", "#dc2626",
  "#ea580c", "#d97706", "#65a30d", "#059669",
  "#0891b2", "#0284c7", "#64748b", "#1e293b",
];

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
  layout: {
    display: "grid",
    gridTemplateColumns: "260px 1fr",
    gap: 20,
    alignItems: "start",
  },
  card: {
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 1px 6px rgba(0,0,0,0.07)",
    overflow: "hidden",
  },
  cardHead: {
    padding: "14px 18px",
    borderBottom: "1px solid #f1f5f9",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontWeight: 600,
    fontSize: 13,
    color: "#475569",
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  },
  roleRow: {
    padding: "13px 18px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 10,
    borderBottom: "1px solid #f8fafc",
    transition: "background 0.1s",
  },
  roleDot: { width: 10, height: 10, borderRadius: "50%", flexShrink: 0 },
  roleName: { flex: 1, fontSize: 14, fontWeight: 500, color: "#1e293b" },
  systemTag: {
    fontSize: 10,
    fontWeight: 700,
    padding: "2px 6px",
    borderRadius: 4,
    background: "#f1f5f9",
    color: "#94a3b8",
    letterSpacing: "0.06em",
    textTransform: "uppercase",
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
    whiteSpace: "nowrap",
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
  btnDanger: {
    padding: "4px 10px",
    background: "none",
    color: "#ef4444",
    border: "1px solid #fecaca",
    borderRadius: 6,
    fontSize: 12,
    cursor: "pointer",
  },
  detailHead: {
    padding: "18px 22px",
    borderBottom: "1px solid #f1f5f9",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  nameRow: { display: "flex", alignItems: "center", gap: 10 },
  nameInput: {
    fontSize: 18,
    fontWeight: 700,
    color: "#1e293b",
    border: "none",
    borderBottom: "2px solid #4f46e5",
    outline: "none",
    padding: "2px 0",
    background: "transparent",
    minWidth: 160,
  },
  nameStatic: { fontSize: 18, fontWeight: 700, color: "#1e293b" },
  colorRow: { display: "flex", gap: 6, flexWrap: "wrap" },
  swatch: {
    width: 22,
    height: 22,
    borderRadius: 6,
    cursor: "pointer",
    transition: "transform 0.1s",
    boxSizing: "border-box",
  },
  permWrap: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th: {
    padding: "9px 14px",
    textAlign: "center",
    fontWeight: 600,
    color: "#64748b",
    borderBottom: "2px solid #e2e8f0",
    whiteSpace: "nowrap",
    fontSize: 11,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
  },
  thFirst: { textAlign: "left", padding: "9px 20px" },
  td: { padding: "9px 14px", textAlign: "center", borderBottom: "1px solid #f1f5f9" },
  tdFirst: { padding: "9px 20px", textAlign: "left", fontWeight: 500, color: "#374151", fontSize: 13 },
  checkbox: { width: 17, height: 17, cursor: "pointer", accentColor: "#4f46e5" },
  detailFooter: {
    padding: "14px 22px",
    borderTop: "1px solid #f1f5f9",
    display: "flex",
    justifyContent: "flex-end",
    gap: 8,
  },
  systemNotice: {
    margin: "10px 22px",
    padding: "10px 14px",
    background: "#f8fafc",
    borderRadius: 8,
    color: "#64748b",
    fontSize: 12,
    textAlign: "center",
  },
  denied: {
    display: "flex", flexDirection: "column", alignItems: "center",
    justifyContent: "center", minHeight: "calc(100vh - 56px)", color: "#94a3b8", gap: 8,
  },
  loading: { padding: 48, textAlign: "center", color: "#94a3b8" },
  empty: { padding: 40, textAlign: "center", color: "#94a3b8", fontSize: 14 },
};

// Build a blank permissions object with all false
function blankPermissions() {
  return Object.fromEntries(
    RESOURCES.map((r) => [r, Object.fromEntries(ACTIONS.map((a) => [a, false]))])
  );
}

function RoleManager() {
  const { can } = usePermission();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null); // role.id (slug)
  const [draft, setDraft] = useState(null); // { name, color, permissions } — null when viewing
  const [saving, setSaving] = useState(false);

  const loadRoles = useCallback(async () => {
    setLoading(true);
    const result = await fetchRoles();
    const list = Array.isArray(result) ? result : result?.data || [];
    setRoles(list);
    if (list.length && !selectedId) setSelectedId(list[0].id);
    setLoading(false);
  }, [selectedId]);

  useEffect(() => { loadRoles(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!can("roles", "view")) {
    return (
      <div style={S.denied}>
        <h2 style={{ margin: 0 }}>Access Denied</h2>
        <p>You don't have permission to view roles.</p>
        <Link to="/" style={S.link}>Go home</Link>
      </div>
    );
  }

  const selected = roles.find((r) => r.id === selectedId) || null;
  const isEditing = draft !== null;

  const openRole = (role) => { setSelectedId(role.id); setDraft(null); };

  const startEdit = () => {
    setDraft({
      name: selected.name,
      color: selected.color,
      permissions: JSON.parse(JSON.stringify(selected.permissions)),
    });
  };

  const cancelEdit = () => setDraft(null);

  const togglePerm = (resource, action) => {
    if (!draft) return;
    setDraft((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [resource]: { ...prev.permissions[resource], [action]: !prev.permissions[resource][action] },
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    const result = await updateRole(selected.dbId, {
      name: draft.name || selected.name,
      color: draft.color,
      permissions: draft.permissions,
    });
    if (result) {
      const updated = result.data || result;
      setRoles((prev) => prev.map((r) => (r.id === selectedId ? updated : r)));
      setDraft(null);
      toast.success("Role saved.");
    }
    setSaving(false);
  };

  const handleCreate = async () => {
    const permissions = blankPermissions();
    const result = await createRole({ name: "New Role", color: PRESET_COLORS[5], permissions });
    if (result) {
      const newRole = result.data || result;
      setRoles((prev) => [...prev, newRole]);
      setSelectedId(newRole.id);
      setDraft({ name: newRole.name, color: newRole.color, permissions: newRole.permissions });
      toast.success("Role created.");
    }
  };

  const handleDelete = async (role) => {
    if (!window.confirm(`Delete role "${role.name}"? Users assigned to it will lose their permissions.`)) return;
    const result = await deleteRole(role.dbId);
    if (result !== undefined) {
      setRoles((prev) => prev.filter((r) => r.id !== role.id));
      if (selectedId === role.id) setSelectedId(roles.find((r) => r.id !== role.id)?.id || null);
      toast.success("Role deleted.");
    }
  };

  const perms = isEditing ? draft.permissions : selected?.permissions;

  return (
    <div style={S.page}>
      <div style={S.pageHeader}>
        <div>
          <h1 style={S.h1}>Role Manager</h1>
          <div style={S.breadcrumb}>
            <Link to="/" style={S.link}>Home</Link>
            {" / "}
            <Link to="/admin/users" style={S.link}>Users</Link>
            {" / Roles"}
          </div>
        </div>
        {can("roles", "add") && (
          <button style={S.btnPrimary} onClick={handleCreate}>+ New Role</button>
        )}
      </div>

      {loading ? (
        <div style={S.loading}>Loading roles…</div>
      ) : (
        <div style={S.layout}>
          {/* ── Roles list ── */}
          <div style={S.card}>
            <div style={S.cardHead}>
              <span>Roles</span>
              <span style={{ fontWeight: 400, fontSize: 12 }}>{roles.length} total</span>
            </div>
            {roles.map((role) => (
              <div
                key={role.id}
                style={{ ...S.roleRow, background: selectedId === role.id ? "#f5f3ff" : "transparent" }}
                onClick={() => openRole(role)}
              >
                <span style={{ ...S.roleDot, background: role.color }} />
                <span style={S.roleName}>{role.name}</span>
                {role.isSystem && <span style={S.systemTag}>system</span>}
                {!role.isSystem && can("roles", "delete") && (
                  <button
                    style={S.btnDanger}
                    onClick={(e) => { e.stopPropagation(); handleDelete(role); }}
                  >
                    Del
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* ── Permission matrix ── */}
          {selected ? (
            <div style={S.card}>
              <div style={S.detailHead}>
                <div style={S.nameRow}>
                  <span style={{ ...S.roleDot, width: 14, height: 14, background: isEditing ? draft.color : selected.color }} />
                  {isEditing ? (
                    <input
                      style={S.nameInput}
                      value={draft.name}
                      onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Role name"
                    />
                  ) : (
                    <span style={S.nameStatic}>{selected.name}</span>
                  )}
                  {selected.isSystem && <span style={S.systemTag}>system</span>}
                </div>

                {isEditing && (
                  <div style={S.colorRow}>
                    {PRESET_COLORS.map((c) => (
                      <div
                        key={c}
                        style={{
                          ...S.swatch,
                          background: c,
                          border: draft.color === c ? "3px solid #1e293b" : "2px solid transparent",
                          transform: draft.color === c ? "scale(1.18)" : "scale(1)",
                        }}
                        onClick={() => setDraft((p) => ({ ...p, color: c }))}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div style={S.permWrap}>
                <table style={S.table}>
                  <thead>
                    <tr>
                      <th style={{ ...S.th, ...S.thFirst }}>Resource</th>
                      {ACTIONS.map((a) => (
                        <th key={a} style={S.th}>{ACTION_LABELS[a]}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {RESOURCES.map((r) => (
                      <tr key={r}>
                        <td style={S.tdFirst}>{RESOURCE_LABELS[r]}</td>
                        {ACTIONS.map((a) => (
                          <td key={a} style={S.td}>
                            <input
                              type="checkbox"
                              style={S.checkbox}
                              checked={perms?.[r]?.[a] || false}
                              onChange={() => togglePerm(r, a)}
                              disabled={!isEditing || selected.isSystem}
                              title={selected.isSystem ? "System roles cannot be modified" : ""}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {selected.isSystem && (
                <p style={S.systemNotice}>
                  System roles are read-only. Create a custom role to define your own permissions.
                </p>
              )}

              {!selected.isSystem && can("roles", "edit") && (
                <div style={S.detailFooter}>
                  {isEditing ? (
                    <>
                      <button style={S.btnSecondary} onClick={cancelEdit} disabled={saving}>Cancel</button>
                      <button
                        style={{ ...S.btnPrimary, opacity: saving ? 0.7 : 1 }}
                        onClick={handleSave}
                        disabled={saving}
                      >
                        {saving ? "Saving…" : "Save Changes"}
                      </button>
                    </>
                  ) : (
                    <button style={S.btnPrimary} onClick={startEdit}>Edit Role</button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div style={{ ...S.card, ...S.empty }}>
              Select a role to view its permissions.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default RoleManager;
