import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Route guard on the client: redirects to /login if no session user.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <p className="status">Checking session…</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
