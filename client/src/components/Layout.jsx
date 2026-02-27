import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user } = useAuth();

  return (
    <div className="app">
      <Navbar />

      <main className="container" aria-live="polite">
        {!user ? (
          <div
            className="auth-banner"
            style={{
              padding: 12,
              margin: "12px 0",
              border: "1px solid #ddd",
              borderRadius: 8,
            }}
          >
            Kamu belum login. Silakan <strong>Login</strong> atau{" "}
            <strong>Register</strong> untuk akses Dashboard & Profile.
          </div>
        ) : (
          <div style={{ margin: "12px 0", opacity: 0.85 }}>
            Logged in as{" "}
            <strong>{user?.username || user?.email || "User"}</strong>
          </div>
        )}

        <Outlet />
      </main>

      <footer className="footer">
        © {new Date().getFullYear()} Movie Explorer
      </footer>
    </div>
  );
}
