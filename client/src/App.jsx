import React, { useState, useEffect } from "react";
import "./styles.css";
import { Alert, LoginForm, RegisterForm, Dashboard } from "./components";

// Main App Component
function App() {
  const [view, setView] = useState("login"); // 'login', 'register', 'dashboard'
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [username, setUsername] = useState(
    localStorage.getItem("username") || "",
  );
  const [alert, setAlert] = useState({ message: "", type: "" });

  // Initialize on mount
  useEffect(() => {
    if (token) {
      setView("dashboard");
      verifyToken();
    }
  }, []);

  const verifyToken = async () => {
    try {
      const response = await fetch("/protected", {
        headers: {
          Authorization: token,
        },
      });

      if (!response.ok) {
        handleLogout();
      }
    } catch (error) {
      console.error("Token verification failed:", error);
    }
  };

  const handleLogin = (newToken, user) => {
    setToken(newToken);
    setUsername(user);
    localStorage.setItem("token", newToken);
    localStorage.setItem("username", user);
    setTimeout(() => setView("dashboard"), 500);
  };

  const handleLogout = () => {
    setToken("");
    setUsername("");
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setView("login");
    showAlert("Logged out successfully", "success");
  };

  const showAlert = (message, type) => {
    setAlert({ message, type });
    setTimeout(() => setAlert({ message: "", type: "" }), 3000);
  };

  return (
    <div className="container">
      <div className="header">
        <h1>Secure Task Manager</h1>
        <p>JWT Authentication Demo</p>
      </div>

      <div className="content">
        <Alert message={alert.message} type={alert.type} />

        {view === "login" && (
          <LoginForm
            onLogin={handleLogin}
            onSwitchToRegister={() => setView("register")}
            showAlert={showAlert}
          />
        )}

        {view === "register" && (
          <RegisterForm
            onSwitchToLogin={() => setView("login")}
            showAlert={showAlert}
          />
        )}

        {view === "dashboard" && (
          <Dashboard
            username={username}
            token={token}
            onLogout={handleLogout}
            showAlert={showAlert}
          />
        )}
      </div>
    </div>
  );
}

export default App;
