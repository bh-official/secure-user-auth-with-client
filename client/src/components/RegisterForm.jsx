import React, { useState } from "react";

// API Configuration - use empty string for relative URLs (Vite proxy will handle it)
const API_URL = "";

function RegisterForm({ onSwitchToLogin, showAlert }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      showAlert("Please fill in all fields", "error");
      return;
    }

    if (password.length < 6) {
      showAlert("Password must be at least 6 characters", "error");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        showAlert("Account created successfully! Please login.", "success");
        setTimeout(onSwitchToLogin, 1500);
      } else {
        showAlert(data.error || "Registration failed", "error");
      }
    } catch (error) {
      showAlert("Cannot connect to server. Is it running?", "error");
    }

    setIsLoading(false);
  };

  return (
    <div className="auth-form">
      <h2 className="form-title">Create Account</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="registerUsername">Username</label>
          <input
            type="text"
            id="registerUsername"
            placeholder="Choose a username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="registerPassword">Password</label>
          <input
            type="password"
            id="registerPassword"
            placeholder="Create a password (min 6 chars)"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          {isLoading ? (
            <>
              <span className="loading"></span> Loading...
            </>
          ) : (
            "Create Account"
          )}
        </button>
      </form>

      <div className="switch-form">
        Already have an account? <a onClick={onSwitchToLogin}>Sign In</a>
      </div>
    </div>
  );
}

export default RegisterForm;
