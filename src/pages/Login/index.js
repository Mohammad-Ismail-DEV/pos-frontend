import { useState } from "react";
import { useAtom } from "jotai";
import { atomUser } from "../../store/atoms";
import { loginUser } from "../../api/auth";

const S = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  card: {
    background: "#fff",
    borderRadius: 16,
    padding: "48px 40px",
    width: 380,
    boxShadow: "0 24px 64px rgba(0,0,0,0.35)",
  },
  logoWrap: {
    textAlign: "center",
    marginBottom: 32,
  },
  logoBox: {
    width: 60,
    height: 60,
    background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
    borderRadius: 16,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 16px",
    fontSize: 30,
    boxShadow: "0 8px 24px rgba(79,70,229,0.35)",
  },
  title: {
    margin: 0,
    fontSize: 26,
    fontWeight: 700,
    color: "#1e293b",
    letterSpacing: "-0.02em",
  },
  subtitle: {
    margin: "6px 0 0",
    fontSize: 14,
    color: "#94a3b8",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 18,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: "#374151",
    letterSpacing: "0.01em",
  },
  input: {
    padding: "11px 14px",
    fontSize: 15,
    border: "1.5px solid #e2e8f0",
    borderRadius: 8,
    outline: "none",
    color: "#1e293b",
    background: "#f8fafc",
    width: "100%",
    boxSizing: "border-box",
    transition: "border-color 0.15s",
  },
  btn: {
    padding: "13px",
    background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    marginTop: 4,
    boxShadow: "0 4px 14px rgba(79,70,229,0.35)",
    transition: "opacity 0.15s",
  },
  error: {
    padding: "11px 14px",
    background: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: 8,
    color: "#dc2626",
    fontSize: 13,
    lineHeight: 1.5,
  },
};

function Login() {
  const [, setUser] = useAtom(atomUser);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Username and password are required.");
      return;
    }
    setLoading(true);
    setError("");

    const result = await loginUser({ username: username.trim(), password });

    if (result) {
      // Backend may return { token, user, permissions, roleData } directly or
      // wrapped in { data: { ... } }
      const payload = result.data || result;
      const { token, user, permissions, roleData } = payload || {};

      if (token && user) {
        setUser({
          id: user.id,
          username: user.username,
          displayName: user.display_name || user.username,
          roleId: user.role,      // slug: 'admin' | 'cashier' | custom
          token,
          permissions: permissions || {},  // { resource: { action: bool } }
          roleData: roleData || { id: user.role, name: user.role }, // { id, name, color, ... }
        });
      } else {
        setError("Unexpected server response. Please contact support.");
      }
    } else {
      setError("Invalid username or password.");
    }

    setLoading(false);
  };

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.logoWrap}>
          <div style={S.logoBox}>🏪</div>
          <h1 style={S.title}>POS System</h1>
          <p style={S.subtitle}>Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} style={S.form}>
          {error && <div style={S.error}>{error}</div>}

          <div style={S.field}>
            <label style={S.label}>Username</label>
            <input
              style={S.input}
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              autoComplete="username"
            />
          </div>

          <div style={S.field}>
            <label style={S.label}>Password</label>
            <input
              style={S.input}
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            style={{ ...S.btn, opacity: loading ? 0.7 : 1, cursor: loading ? "default" : "pointer" }}
            disabled={loading}
          >
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
