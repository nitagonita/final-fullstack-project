import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return <Navigate to="/login" replace />;

  async function handleLogout() {
    try {
      await logout?.();
    } finally {
      navigate("/", { replace: true });
    }
  }

  return (
    <div style={{ padding: 16, maxWidth: 720 }}>
      <h1 style={{ marginBottom: 8 }}>Profile</h1>

      <div
        style={{
          padding: 12,
          border: "1px solid #ddd",
          borderRadius: 10,
          marginBottom: 16,
        }}
      >
        <div style={{ marginBottom: 8 }}>
          <strong>Username:</strong>{" "}
          {user?.username || <span style={{ opacity: 0.7 }}>-</span>}
        </div>
        <div style={{ marginBottom: 8 }}>
          <strong>Email:</strong>{" "}
          {user?.email || <span style={{ opacity: 0.7 }}>-</span>}
        </div>
        <div>
          <strong>User ID:</strong>{" "}
          {user?.id || user?._id || <span style={{ opacity: 0.7 }}>-</span>}
        </div>
      </div>

      <button onClick={handleLogout} style={{ padding: "10px 14px" }}>
        Logout
      </button>
    </div>
  );
}
