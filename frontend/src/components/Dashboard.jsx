import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { authApi } from "../api/auth.js";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Verify the session on the server. If the session is missing/expired the
  // panel must not be shown, so we redirect to login.
  useEffect(() => {
    authApi.dashboard().catch(() => navigate("/login", { replace: true }));
  }, [navigate]);

  return (
    <div className="card">
      <h2>Welcome</h2>
      <p>
        You are logged in as <strong>{user?.email}</strong>.
      </p>
      <button className="secondary" onClick={logout}>
        Log out
      </button>
    </div>
  );
}
