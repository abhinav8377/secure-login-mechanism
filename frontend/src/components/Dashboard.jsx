import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { authApi } from "../api/auth.js";
import { User, LogOut, Shield } from "lucide-react";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Verify the session on the server. If the session is missing/expired the
  // panel must not be shown, so we redirect to login.
  useEffect(() => {
    authApi.dashboard().catch(() => navigate("/login", { replace: true }));
  }, [navigate]);

  return (
    <div className="auth-container">
      <div className="auth-logo">
        <Shield size={48} strokeWidth={1.5} />
        <h1>Secure Login</h1>
      </div>
      <div className="card">
        <h2>Welcome</h2>
        <div className="user-info">
          <p>
            <User
              size={16}
              style={{
                display: "inline",
                marginRight: "8px",
                verticalAlign: "middle",
              }}
            />
            You are logged in as <strong>{user?.email}</strong>
          </p>
        </div>
        <button className="secondary" onClick={logout}>
          <LogOut size={18} />
          Log out
        </button>
      </div>
    </div>
  );
}
