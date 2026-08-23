import { Routes, Route, Link, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import { Shield, LogIn, UserPlus, LayoutDashboard } from "lucide-react";
import Hero from "./components/Hero.jsx";
import LoginForm from "./components/LoginForm.jsx";
import RegisterForm from "./components/RegisterForm.jsx";
import Dashboard from "./components/Dashboard.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

export default function App() {
  const { user } = useAuth();
  const location = useLocation();

  // Show header only on home page
  const showHeader = location.pathname === "/" && !user;

  return (
    <div className="app">
      {showHeader && (
        <header className="topbar">
          <span className="brand">
            <Shield size={24} strokeWidth={2} />
            Secure Login
          </span>
          <nav>
            <Link to="/login">
              <LogIn size={16} />
              Login
            </Link>
            <Link to="/register">
              <UserPlus size={16} />
              Register
            </Link>
          </nav>
        </header>
      )}

      <main className="container">
        <Routes>
          <Route path="/" element={user ? <Dashboard /> : <Hero />} />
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
