import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { useCart } from "../hooks/useCart.js";
import { useInstallPrompt } from "../hooks/useInstallPrompt.js";

function Header() {
  const { count } = useCart();
  const { user, profile, role, logout } = useAuth();
  const navigate = useNavigate();
  const { canInstall, install } = useInstallPrompt();

  const userRole = role ?? profile?.role;
  const userName =
    profile?.displayName ??
    profile?.name ??
    user?.displayName ??
    user?.email?.split("@")[0];

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  function linkClass({ isActive }) {
    return isActive ? "link active" : "link";
  }

  return (
    <header className="header">
      <h1 className="logo">CampusEats</h1>

      <nav className="nav" aria-label="Main navigation">
        {canInstall && (
          <button type="button" className="link install-btn" onClick={install}>
            Install app
          </button>
        )}

        <NavLink to="/" end className={linkClass}>
          Vendors
        </NavLink>

        <NavLink to="/orders" className={linkClass}>
          My Orders
        </NavLink>

        <NavLink
          to="/cart"
          className={({ isActive }) =>
            isActive ? "link cart active" : "link cart"
          }
        >
          Cart <span className="badge">{count}</span>
        </NavLink>

        {userRole === "vendor" && (
          <NavLink to="/dashboard" className={linkClass}>
            Dashboard
          </NavLink>
        )}

        {userRole === "admin" && (
          <NavLink to="/admin" className={linkClass}>
            Admin
          </NavLink>
        )}

        {userRole === "student" && (
          <NavLink to="/become-vendor" className={linkClass}>
            Sell food
          </NavLink>
        )}

        {user ? (
          <>
            <span className="header-greeting">
              Hi, {userName}
              {userRole && ` (${userRole})`}
            </span>

            <button type="button" className="link" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <NavLink to="/login" className={linkClass}>
            Log in
          </NavLink>
        )}
      </nav>
    </header>
  );
}

export default Header;