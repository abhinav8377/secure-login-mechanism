import { Routes, Route, Link, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import LoginForm from "./components/LoginForm.jsx";
import RegisterForm from "./components/RegisterForm.jsx";
import Dashboard from "./components/Dashboard.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

export default function App() {
  const { user } = useAuth();
  const location = useLocation();

  return (
    <div className="app">
      <header className="topbar">
        <span className="brand">🔐 Secure Login</span>
        <nav>
          {!user && location.pathname !== "/login" && <Link to="/login">Login</Link>}
          {!user && location.pathname !== "/register" && (
            <Link to="/register">Register</Link>
          )}
          {user && <Link to="/dashboard">Dashboard</Link>}
        </nav>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<LoginForm />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<RegisterForm />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
