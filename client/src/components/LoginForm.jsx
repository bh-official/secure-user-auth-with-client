import React, { useState } from "react";

// API Configuration - use empty string for relative URLs (Vite proxy will handle it)
const API_URL = "";

function LoginForm({ onLogin, onSwitchToRegister, showAlert }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      showAlert("Please fill in all fields", "error");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        onLogin(data.token, username);
        showAlert("Login successful!", "success");
      } else {
        showAlert(data.message || "Login failed", "error");
      }
    } catch (error) {
      showAlert("Cannot connect to server. Is it running?", "error");
    }

    setIsLoading(false);
  };

  return (
    <div className="auth-form">
      <h2 className="form-title">Sign In</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="loginUsername">Username</label>
          <input
            type="text"
            id="loginUsername"
            placeholder="Enter your username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="loginPassword">Password</label>
          <input
            type="password"
            id="loginPassword"
            placeholder="Enter your password"
            autoComplete="current-password"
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
            "Sign In"
          )}
        </button>
      </form>

      <div className="switch-form">
        Don't have an account?{" "}
        <a onClick={onSwitchToRegister}>Create Account</a>
      </div>
    </div>
  );
}

export default LoginForm;
