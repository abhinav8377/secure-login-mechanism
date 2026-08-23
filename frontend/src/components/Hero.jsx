import { Shield, Lock, Clock, Key } from "lucide-react";
import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <div className="hero-container">
      <div className="hero-content">
        <div className="hero-icon">
          <Shield size={64} strokeWidth={1.5} />
        </div>
        <h1 className="hero-title">Secure Login System</h1>
        <p className="hero-subtitle">
          Enterprise-grade authentication with advanced security features
        </p>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <Lock size={24} />
            </div>
            <h3>Password Hashing</h3>
            <p>Bcrypt encryption for secure password storage</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Clock size={24} />
            </div>
            <h3>Rate Limiting</h3>
            <p>Protection against brute force attacks</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Shield size={24} />
            </div>
            <h3>Account Lockout</h3>
            <p>Automatic lockout after failed attempts</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Key size={24} />
            </div>
            <h3>Secure Sessions</h3>
            <p>Token-based authentication with Redis</p>
          </div>
        </div>

        <div className="hero-actions">
          <Link to="/login" className="hero-button primary">
            Get Started
          </Link>
          <Link to="/register" className="hero-button secondary">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
