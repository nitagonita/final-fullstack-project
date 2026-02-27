import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  function handleLogout() {
    logout?.();
    navigate("/", { replace: true });
  }

  return (
    <nav className="nav">
      <div className="container nav-row">
        <button className="logo" onClick={() => navigate("/")}>
          🎬 Movie Explorer
        </button>

        <ul className="menu">
          <li>
            <NavLink to="/" end>
              Home
            </NavLink>
          </li>

          <li>
            <NavLink to="/search">Search</NavLink>
          </li>

          {/* Protected-style links */}
          {user && (
            <>
              <li>
                <NavLink to="/favourites">Favourites</NavLink>
              </li>
              <li>
                <NavLink to="/dashboard">Dashboard</NavLink>
              </li>
              <li>
                <NavLink to="/profile">Profile</NavLink>
              </li>
            </>
          )}
        </ul>

        <div className="auth-section">
          {!user ? (
            <>
              <button onClick={() => navigate("/login")}>Login</button>
              <button onClick={() => navigate("/register")}>Register</button>
            </>
          ) : (
            <>
              <span style={{ marginRight: 12 }}>
                👋 {user.username || user.email}
              </span>
              <button onClick={handleLogout}>Logout</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
