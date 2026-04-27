import { useState, useEffect, useCallback } from "react";

// ─── Utility helpers ──────────────────────────────────────────────
const LS = {
  get: (k, fallback = null) => {
    try {
      const v = localStorage.getItem(k);
      return v !== null ? JSON.parse(v) : fallback;
    } catch { return fallback; }
  },
  set: (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  },
};

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

const PRIORITY_META = {
  High:   { color: "#ef4444", bg: "rgba(239,68,68,0.12)",  label: "High",   dot: "#ef4444" },
  Medium: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)", label: "Medium", dot: "#f59e0b" },
  Low:    { color: "#22d3ee", bg: "rgba(34,211,238,0.12)", label: "Low",    dot: "#22d3ee" },
};

// ─── Theme Toggle ──────────────────────────────────────────────────
function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === "dark";
  return (
    <button
      className="theme-toggle"
      onClick={onToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
    >
      <span className="theme-track">
        <span className={`theme-thumb${isDark ? "" : " light"}`}>
          {isDark ? (
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          ) : (
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="5"/>
              <line x1="12" y1="1" x2="12" y2="3"/>
              <line x1="12" y1="21" x2="12" y2="23"/>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
              <line x1="1" y1="12" x2="3" y2="12"/>
              <line x1="21" y1="12" x2="23" y2="12"/>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
          )}
        </span>
      </span>
    </button>
  );
}

// ─── Auth Screen ──────────────────────────────────────────────────
function AuthScreen({ onLogin, theme, onToggleTheme }) {
  const [mode, setMode]         = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [shake, setShake]       = useState(false);

  const triggerShake = () => { setShake(true); setTimeout(() => setShake(false), 500); };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    const u = username.trim();
    const p = password.trim();
    if (!u || !p) { setError("All fields are required."); triggerShake(); return; }
    const users = LS.get("zainvault_users", {});
    if (mode === "signup") {
      if (users[u]) { setError("Username already taken."); triggerShake(); return; }
      users[u] = { password: p };
      LS.set("zainvault_users", users);
      LS.set("zainvault_session", u);
      onLogin(u);
    } else {
      if (!users[u] || users[u].password !== p) {
        setError("Invalid username or password."); triggerShake(); return;
      }
      LS.set("zainvault_session", u);
      onLogin(u);
    }
  };

  return (
    <main className="auth-root">
      <div className="auth-glow" />
      <div className="auth-theme-btn">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>

      <div className="auth-layout">
        {/* Left panel — branding */}
        <div className="auth-panel-left">
          <div className="auth-panel-brand">
            <div className="auth-panel-logo">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 11l3 3L22 4"/>
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
              </svg>
            </div>
            <h1 className="auth-panel-title">Zain Vault</h1>
          </div>
          <p className="auth-panel-tagline">Organize your day,<br/>the smart way.</p>
          <ul className="auth-feature-list">
            {[
              "Smart task prioritization",
              "Progress tracking dashboard",
              "Secure per-user storage",
              "Light and dark workspace",
            ].map((f) => (
              <li key={f} className="auth-feature-item">
                <span className="auth-feature-check">
                  <svg width="10" height="10" viewBox="0 0 12 10" fill="none">
                    <path d="M1 5l3.5 3.5L11 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Right panel — form card */}
        <div className={`auth-card${shake ? " shake" : ""}`}>
          <div className="auth-brand">
            <div className="brand-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M9 11l3 3L22 4"/>
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
              </svg>
            </div>
            <span className="brand-name">Zain Vault</span>
          </div>
          <p className="brand-tag">{mode === "login" ? "Welcome back." : "Create your workspace."}</p>

          <nav className="auth-toggle" aria-label="Authentication mode">
            <button className={mode === "login" ? "active" : ""}
              onClick={() => { setMode("login"); setError(""); }}>Login</button>
            <button className={mode === "signup" ? "active" : ""}
              onClick={() => { setMode("signup"); setError(""); }}>Sign Up</button>
          </nav>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="field-group">
              <label htmlFor="auth-username">Username</label>
              <div className="input-wrap">
                <span className="input-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </span>
                <input id="auth-username" type="text" autoComplete="username"
                  placeholder="e.g. zainvault" value={username}
                  onChange={(e) => setUsername(e.target.value)} />
              </div>
            </div>
            <div className="field-group">
              <label htmlFor="auth-password">Password</label>
              <div className="input-wrap">
                <span className="input-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input id="auth-password" type="password"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  placeholder="••••••••" value={password}
                  onChange={(e) => setPassword(e.target.value)} />
              </div>
            </div>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button type="submit" className="btn-primary full-width">
              {mode === "login" ? "Sign In" : "Create Account"}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </button>
          </form>

          <p className="auth-hint">
            {mode === "login" ? "No account yet? " : "Already have an account? "}
            <button className="link-btn"
              onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}>
              {mode === "login" ? "Sign Up" : "Login"}
            </button>
          </p>
        </div>
      </div>
    </main>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────
function Sidebar({ user, collapsed, onToggle, onLogout, theme, onToggleTheme, activeView, onSetView }) {
  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" rx="1"/>
          <rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="3" y="14" width="7" height="7" rx="1"/>
          <rect x="14" y="14" width="7" height="7" rx="1"/>
        </svg>
      ),
    },
    {
      id: "tasks",
      label: "My Tasks",
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="8" y1="6" x2="21" y2="6"/>
          <line x1="8" y1="12" x2="21" y2="12"/>
          <line x1="8" y1="18" x2="21" y2="18"/>
          <line x1="3" y1="6" x2="3.01" y2="6"/>
          <line x1="3" y1="12" x2="3.01" y2="12"/>
          <line x1="3" y1="18" x2="3.01" y2="18"/>
        </svg>
      ),
    },
    {
      id: "add",
      label: "Add Task",
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="16"/>
          <line x1="8" y1="12" x2="16" y2="12"/>
        </svg>
      ),
    },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {!collapsed && (
        <div className="sidebar-overlay" onClick={onToggle} aria-hidden="true" />
      )}

      <aside className={`sidebar${collapsed ? " collapsed" : ""}`} aria-label="Main navigation">
        {/* Sidebar header */}
        <div className="sidebar-header">
          {!collapsed && (
            <div className="sidebar-brand">
              <div className="sb-logo">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M9 11l3 3L22 4"/>
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                </svg>
              </div>
              <div className="sb-brand-text">
                <span className="sb-app-name">Zain Vault</span>
                <span className="sb-app-sub">Workspace</span>
              </div>
            </div>
          )}
          <button className="sidebar-toggle-btn" onClick={onToggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6"/>
                <line x1="3" y1="12" x2="21" y2="12"/>
                <line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
            )}
          </button>
        </div>

        {/* User section */}
        {!collapsed && (
          <div className="sidebar-user">
            <div className="sb-user-avatar">{user.charAt(0).toUpperCase()}</div>
            <div className="sb-user-info">
              <span className="sb-user-name">{user}</span>
              <span className="sb-user-role">Personal Workspace</span>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="sidebar-user-mini">
            <div className="sb-user-avatar">{user.charAt(0).toUpperCase()}</div>
          </div>
        )}

        {/* Nav section label */}
        {!collapsed && <div className="sidebar-section-label">Navigation</div>}

        {/* Nav items */}
        <nav className="sidebar-nav" aria-label="Sidebar navigation">
          <ul>
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  className={`sidebar-nav-item${activeView === item.id ? " active" : ""}`}
                  onClick={() => onSetView(item.id)}
                  title={collapsed ? item.label : ""}
                  aria-label={item.label}
                >
                  <span className="sidebar-nav-icon">{item.icon}</span>
                  {!collapsed && <span className="sidebar-nav-label">{item.label}</span>}
                  {!collapsed && activeView === item.id && <span className="sidebar-nav-pip" />}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom controls */}
        <div className="sidebar-bottom">
          {!collapsed && <div className="sidebar-section-label">Preferences</div>}
          <div className={`sidebar-bottom-controls${collapsed ? " centered" : ""}`}>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            {!collapsed && (
              <button className="btn-ghost logout-btn" onClick={onLogout}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                Logout
              </button>
            )}
          </div>
          {collapsed && (
            <button className="sb-logout-mini" onClick={onLogout} title="Logout" aria-label="Logout">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

// ─── Stats Card ───────────────────────────────────────────────────
function StatCard({ label, value, accent, icon, sublabel, trend }) {
  return (
    <div className="stat-card" style={{ "--card-accent": accent }}>
      <div className="stat-card-top">
        <span className="stat-icon-wrap" style={{ background: accent + "1a", color: accent }}>
          {icon}
        </span>
        {trend !== undefined && (
          <span className="stat-trend" style={{ color: accent }}>
            {trend}
          </span>
        )}
      </div>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
      {sublabel && <span className="stat-sublabel">{sublabel}</span>}
      <div className="stat-card-glow" />
    </div>
  );
}

// ─── Progress Bar ─────────────────────────────────────────────────
function ProgressBar({ completed, total }) {
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
  return (
    <div className="progress-wrap">
      <div className="progress-header">
        <span className="progress-label">Overall Progress</span>
        <span className="progress-pct">{pct}%</span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ─── Todo Item ────────────────────────────────────────────────────
function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft]     = useState(todo.text);
  const meta = PRIORITY_META[todo.priority];

  const saveEdit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== todo.text) onEdit(todo.id, trimmed);
    setEditing(false);
  };
  const handleKeyDown = (e) => {
    if (e.key === "Enter") saveEdit();
    if (e.key === "Escape") { setDraft(todo.text); setEditing(false); }
  };

  return (
    <li className={`todo-item${todo.done ? " done" : ""}`}>
      <span className="todo-stripe" style={{ background: meta.color }} />
      <button
        className={`check-btn${todo.done ? " checked" : ""}`}
        onClick={() => onToggle(todo.id)}
        aria-label={todo.done ? "Mark incomplete" : "Mark complete"}
        style={todo.done ? {} : { "--hover-color": meta.color }}
      >
        {todo.done && (
          <svg width="10" height="8" viewBox="0 0 11 9" fill="none">
            <path d="M1 4L4 7.5L10 1" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      <div className="todo-body">
        {editing ? (
          <input className="inline-edit" value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={saveEdit} onKeyDown={handleKeyDown}
            autoFocus aria-label="Edit task" />
        ) : (
          <span className="todo-text" onDoubleClick={() => setEditing(true)}
            title="Double-click to edit">{todo.text}</span>
        )}
        <div className="todo-meta-row">
          <span className="priority-badge" style={{ color: meta.color, background: meta.bg }}>
            <span className="badge-dot" style={{ background: meta.color }} />
            {meta.label}
          </span>
        </div>
      </div>

      <div className="todo-actions">
        <button className="icon-btn edit-btn" onClick={() => setEditing(!editing)}
          aria-label="Edit task" title="Edit">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button className="icon-btn del-btn" onClick={() => onDelete(todo.id)}
          aria-label="Delete task" title="Delete">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
            <path d="M9 6V4h6v2"/>
          </svg>
        </button>
      </div>
    </li>
  );
}

// ─── Dashboard Content ────────────────────────────────────────────
function Dashboard({ user, onLogout, theme, onToggleTheme }) {
  const todosKey = `zainvault_todos_${user}`;

  const [todos,       setTodos]       = useState(() => LS.get(todosKey, []));
  const [text,        setText]        = useState("");
  const [priority,    setPriority]    = useState("Medium");
  const [filter,      setFilter]      = useState("All");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeView,  setActiveView]  = useState("dashboard");

  const persist = useCallback((next) => {
    setTodos(next);
    LS.set(todosKey, next);
  }, [todosKey]);

  useEffect(() => { setTodos(LS.get(todosKey, [])); }, [todosKey]);

  // Collapse sidebar on small screens by default
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    if (mq.matches) setSidebarOpen(false);
    const handler = (e) => { if (e.matches) setSidebarOpen(false); };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const total     = todos.length;
  const completed = todos.filter((t) => t.done).length;
  const pending   = total - completed;

  const visible = todos.filter((t) => {
    if (filter === "Active")    return !t.done;
    if (filter === "Completed") return t.done;
    return true;
  });

  const addTodo = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    const next = [{ id: uid(), text: trimmed, priority, done: false, createdAt: Date.now() }, ...todos];
    persist(next);
    setText("");
  };

  const toggleTodo = (id) => persist(todos.map((t) => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTodo = (id) => persist(todos.filter((t) => t.id !== id));
  const editTodo   = (id, newText) => persist(todos.map((t) => t.id === id ? { ...t, text: newText } : t));

  const handleLogout = () => { LS.set("zainvault_session", null); onLogout(); };

  const getGreeting = () => {
  const h = new Date().getHours();

  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Good night";
};

  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className={`vault-shell${sidebarOpen ? "" : " sidebar-collapsed"}`}>
      <Sidebar
        user={user}
        collapsed={!sidebarOpen}
        onToggle={() => setSidebarOpen((v) => !v)}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={onToggleTheme}
        activeView={activeView}
        onSetView={(v) => setActiveView(v)}
      />

      <div className="vault-main">
        {/* Top bar */}
        <header className="vault-topbar" role="banner">
          <div className="vault-topbar-left">
            <button className="topbar-menu-btn" onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle sidebar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6"/>
                <line x1="3" y1="12" x2="21" y2="12"/>
                <line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>
            <div className="topbar-breadcrumb">
              <span className="topbar-vault-name">Zain Vault</span>
              <span className="topbar-sep">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </span>
              <span className="topbar-page-name">
                {activeView === "dashboard" ? "Overview" :
                 activeView === "tasks"     ? "My Tasks" : "Add Task"}
              </span>
            </div>
          </div>
          <div className="vault-topbar-right">
           <span className="topbar-date">
              {new Date().toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
              })}
            </span>
            <span className="user-pill">
              <span className="user-avatar">{user.charAt(0).toUpperCase()}</span>
              <span className="user-name">{user}</span>
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="vault-content" role="main">

          {/* ── OVERVIEW VIEW ── */}
          {activeView === "dashboard" && (
            <div className="view-pane" key="dashboard">
              {/* Hero */}
              <section className="hero-section" aria-label="Dashboard overview">
                <div className="hero-text">
                  <h2 className="dash-greeting">
                    {getGreeting()}, <span className="accent">{user}</span>
                  </h2>
                  <p className="dash-sub">
                    {pending === 0 && total > 0
                      ? "All tasks complete. Outstanding work!"
                      : total === 0
                      ? "Your vault is empty. Start adding tasks."
                      : `You have ${pending} task${pending !== 1 ? "s" : ""} remaining.`}
                  </p>
                  <div className="hero-cta-row">
                    <button className="btn-primary" onClick={() => setActiveView("add")}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <line x1="12" y1="5" x2="12" y2="19"/>
                        <line x1="5" y1="12" x2="19" y2="12"/>
                      </svg>
                      Add Task
                    </button>
                    <button className="btn-secondary" onClick={() => setActiveView("tasks")}>
                      View All Tasks
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="5" y1="12" x2="19" y2="12"/>
                        <polyline points="12 5 19 12 12 19"/>
                      </svg>
                    </button>
                  </div>
                </div>
                {total > 0 && (
                  <div className="hero-side">
                    <div className="hero-donut-wrap">
                      <svg viewBox="0 0 80 80" className="hero-donut" aria-hidden="true">
                        <circle cx="40" cy="40" r="30" fill="none" stroke="var(--surface-3)" strokeWidth="8"/>
                        <circle cx="40" cy="40" r="30" fill="none" stroke="var(--accent)" strokeWidth="8"
                          strokeDasharray={`${2 * Math.PI * 30 * pct / 100} ${2 * Math.PI * 30}`}
                          strokeLinecap="round"
                          transform="rotate(-90 40 40)"
                          style={{ transition: "stroke-dasharray 0.7s cubic-bezier(0.4,0,0.2,1)" }}
                        />
                      </svg>
                      <div className="hero-donut-label">
                        <span className="hero-donut-pct">{pct}%</span>
                        <span className="hero-donut-sub">done</span>
                      </div>
                    </div>
                    <ProgressBar completed={completed} total={total} />
                  </div>
                )}
              </section>

              {/* Stats */}
              <section className="stats-row" aria-label="Task statistics">
                <StatCard label="Total Tasks" value={total} accent="#22d3ee"
                  sublabel="In your vault"
                  icon={
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="7" height="7" rx="1"/>
                      <rect x="14" y="3" width="7" height="7" rx="1"/>
                      <rect x="3" y="14" width="7" height="7" rx="1"/>
                      <rect x="14" y="14" width="7" height="7" rx="1"/>
                    </svg>
                  }
                />
                <StatCard label="Completed" value={completed} accent="#4ade80"
                  sublabel="Tasks finished"
                  icon={
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                      <polyline points="22 4 12 14.01 9 11.01"/>
                    </svg>
                  }
                />
                <StatCard label="Pending" value={pending} accent="#f59e0b"
                  sublabel="Needs attention"
                  icon={
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"/>
                      <polyline points="12 6 12 12 16 14"/>
                    </svg>
                  }
                />
              </section>

              {/* Recent tasks preview */}
              {todos.length > 0 && (
                <section className="recent-section" aria-label="Recent tasks">
                  <div className="list-header">
                    <h3 className="section-title">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <circle cx="12" cy="12" r="10"/>
                        <polyline points="12 6 12 12 16 14"/>
                      </svg>
                      Recent Tasks
                    </h3>
                    <button className="view-all-btn" onClick={() => setActiveView("tasks")}>
                      View all
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="5" y1="12" x2="19" y2="12"/>
                        <polyline points="12 5 19 12 12 19"/>
                      </svg>
                    </button>
                  </div>
                  <ul className="todo-list">
                    {todos.slice(0, 3).map((todo) => (
                      <TodoItem key={todo.id} todo={todo}
                        onToggle={toggleTodo} onDelete={deleteTodo} onEdit={editTodo} />
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}

          {/* ── TASKS VIEW ── */}
          {activeView === "tasks" && (
            <div className="view-pane" key="tasks">
              <div className="view-page-header">
                <div>
                  <h2 className="view-page-title">My Tasks</h2>
                  <p className="view-page-sub">{total} tasks in your vault</p>
                </div>
                <button className="btn-primary" onClick={() => setActiveView("add")}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="12" y1="5" x2="12" y2="19"/>
                    <line x1="5" y1="12" x2="19" y2="12"/>
                  </svg>
                  New Task
                </button>
              </div>

              <section className="list-section" aria-label="Task list">
                <div className="list-header">
                  <h3 className="section-title">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="8" y1="6" x2="21" y2="6"/>
                      <line x1="8" y1="12" x2="21" y2="12"/>
                      <line x1="8" y1="18" x2="21" y2="18"/>
                      <line x1="3" y1="6" x2="3.01" y2="6"/>
                      <line x1="3" y1="12" x2="3.01" y2="12"/>
                      <line x1="3" y1="18" x2="3.01" y2="18"/>
                    </svg>
                    Tasks
                    {total > 0 && <span className="task-count-badge">{visible.length}</span>}
                  </h3>
                  <nav className="filter-row" aria-label="Filter tasks">
                    {["All", "Active", "Completed"].map((f) => (
                      <button key={f}
                        className={`filter-btn${filter === f ? " active" : ""}`}
                        onClick={() => setFilter(f)} aria-pressed={filter === f}>{f}</button>
                    ))}
                  </nav>
                </div>

                {visible.length === 0 ? (
                  <div className="empty-state" role="status">
                    <div className="empty-icon">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="3" y="3" width="18" height="18" rx="3"/>
                        <path d="M9 12l2 2 4-4"/>
                      </svg>
                    </div>
                    <p className="empty-title">
                      {filter === "Completed" ? "No completed tasks yet." :
                       filter === "Active"    ? "No active tasks. Great job!" :
                                                "No tasks yet."}
                    </p>
                    <p className="empty-sub">Your workspace is clean and ready.</p>
                    <button className="btn-primary" style={{ marginTop: "12px" }} onClick={() => setActiveView("add")}>
                      Add your first task
                    </button>
                  </div>
                ) : (
                  <ul className="todo-list" aria-live="polite">
                    {visible.map((todo) => (
                      <TodoItem key={todo.id} todo={todo}
                        onToggle={toggleTodo} onDelete={deleteTodo} onEdit={editTodo} />
                    ))}
                  </ul>
                )}
              </section>
            </div>
          )}

          {/* ── ADD TASK VIEW ── */}
          {activeView === "add" && (
            <div className="view-pane" key="add">
              <div className="view-page-header">
                <div>
                  <h2 className="view-page-title">Add New Task</h2>
                  <p className="view-page-sub">Create a task and assign its priority</p>
                </div>
              </div>

              <section className="add-section add-section-lg" aria-label="Add new task">
                <h3 className="section-title">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="16"/>
                    <line x1="8" y1="12" x2="16" y2="12"/>
                  </svg>
                  Task Details
                </h3>
                <form onSubmit={(e) => { addTodo(e); setActiveView("tasks"); }} className="add-form-lg">
                  <div className="add-field-group">
                    <label htmlFor="new-todo-lg" className="add-label">Task Description</label>
                    <input id="new-todo-lg" type="text"
                      placeholder="What needs to be done?"
                      value={text} onChange={(e) => setText(e.target.value)}
                      className="add-input add-input-lg" />
                  </div>

                  <div className="add-field-group">
                    <span className="add-label">Priority Level</span>
                    <fieldset className="priority-group priority-group-lg">
                      <legend className="sr-only">Priority</legend>
                      {["High", "Medium", "Low"].map((p) => (
                        <label key={p}
                          className={`priority-option priority-option-lg${priority === p ? " sel" : ""}`}
                          style={priority === p ? {
                            background: PRIORITY_META[p].bg,
                            borderColor: PRIORITY_META[p].color,
                            color: PRIORITY_META[p].color,
                          } : {}}>
                          <input type="radio" name="priority-lg" value={p}
                            checked={priority === p} onChange={() => setPriority(p)} className="sr-only" />
                          <span className="priority-dot" style={{ background: PRIORITY_META[p].dot }} />
                          <div>
                            <div className="priority-option-title">{p}</div>
                            <div className="priority-option-desc">
                              {p === "High" ? "Urgent, do first" :
                               p === "Medium" ? "Normal priority" : "When time allows"}
                            </div>
                          </div>
                        </label>
                      ))}
                    </fieldset>
                  </div>

                  <div className="add-actions-row">
                    <button type="submit" className="btn-primary btn-lg">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <line x1="12" y1="5" x2="12" y2="19"/>
                        <line x1="5" y1="12" x2="19" y2="12"/>
                      </svg>
                      Create Task
                    </button>
                    <button type="button" className="btn-ghost" onClick={() => setActiveView("tasks")}>
                      Cancel
                    </button>
                  </div>
                </form>
              </section>
            </div>
          )}

        </main>

        <footer className="vault-footer" role="contentinfo">
          <span className="foot-brand">Zain Vault</span>
          <span className="foot-sep">—</span>
          <span>© {new Date().getFullYear()} Zain Vault. All rights reserved.</span>
        </footer>
      </div>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(() => {
    const s = LS.get("zainvault_session", null);
    if (!s) return null;
    const users = LS.get("zainvault_users", {});
    return users[s] ? s : null;
  });

  const [theme, setTheme] = useState(() => LS.get("zainvault_theme", "dark"));

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    LS.set("zainvault_theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  return (
    <div className="app-shell">
      {user ? (
        <Dashboard user={user} onLogout={() => setUser(null)}
          theme={theme} onToggleTheme={toggleTheme} />
      ) : (
        <AuthScreen onLogin={(u) => setUser(u)}
          theme={theme} onToggleTheme={toggleTheme} />
      )}
    </div>
  );
}