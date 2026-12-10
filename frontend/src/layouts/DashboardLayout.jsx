import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  UserRound,
  X,
} from "lucide-react";
import useAuth from "../features/auth/hooks/useAuth";
import ConfirmDialog from "../components/feedback/ConfirmDialog";

const adminLinks = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/employees", label: "Employees", icon: Users },
  { to: "/departments", label: "Departments", icon: Building2 },
];

const employeeLinks = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/profile", label: "My profile", icon: UserRound },
];

export default function DashboardLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const links = user?.role === "Admin" ? adminLinks : employeeLinks;
  const currentLink = links.find(
    (link) =>
      location.pathname === link.to ||
      (link.to !== "/dashboard" && location.pathname.startsWith(link.to))
  );
  const title = currentLink?.label || "Workspace";

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOut();
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
      setLogoutOpen(false);
    }
  }

  return (
    <div className="app-shell">
      {mobileOpen && (
        <button
          className="sidebar-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={[
          "sidebar",
          collapsed ? "sidebar-collapsed" : "",
          mobileOpen ? "sidebar-mobile-open" : "",
        ].join(" ")}
      >
        <div className="brand-lockup">
          <div className="brand-mark">N</div>
          {!collapsed && (
            <div className="brand-copy">
              <strong>Northstar</strong>
              <span>People operations</span>
            </div>
          )}
          <button
            className="icon-button sidebar-collapse"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
          <button
            className="icon-button sidebar-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="workspace-label">{!collapsed && "WORKSPACE"}</div>
        <nav className="side-nav">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `side-link ${isActive ? "side-link-active" : ""}`
              }
              title={collapsed ? label : undefined}
            >
              <Icon size={19} strokeWidth={1.8} />
              {!collapsed && <span>{label}</span>}
              {!collapsed && to === "/employees" && (
                <span className="side-link-dot" />
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-mini">
            <div className="avatar avatar-sidebar">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            {!collapsed && (
              <div className="profile-mini-copy">
                <strong>{user?.name}</strong>
                <span>{user?.role}</span>
              </div>
            )}
          </div>
          <button className="logout-link" onClick={() => setLogoutOpen(true)} title="Sign out">
            <LogOut size={18} />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      <div className={`main-column ${collapsed ? "main-column-wide" : ""}`}>
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu-button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="eyebrow">PEOPLE / {user?.role?.toUpperCase()}</p>
              <h1>{title}</h1>
            </div>
          </div>
          <div className="topbar-right">
            <div className="topbar-date">
              <span className="status-indicator" />
              <span>Workspace active</span>
            </div>
            <div className="avatar avatar-top">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>Northstar People Operations</span>
          <span>Employee workspace</span>
        </footer>
      </div>
      <ConfirmDialog
        open={logoutOpen}
        title="Sign out of your account?"
        description="You will need to sign in again to access your workspace."
        confirmText="Sign out"
        tone="neutral"
        loading={loggingOut}
        onCancel={() => !loggingOut && setLogoutOpen(false)}
        onConfirm={handleLogout}
      />
    </div>
  );
}
