import React, { useState } from "react";
import "./theme.css";
import Login from "./Login";
import Register from "./Register";
import AdminDashboard from "./AdminDashboard";
import ComplaintForm from "./ComplaintForm";

function App() {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });
  const [view, setView] = useState("login");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setView("login");
  };

  if (!user) {
    if (view === "register") {
      return (
        <Register
          onRegisterSuccess={(u) => setUser(u)}
          goToLogin={() => setView("login")}
        />
      );
    }
    return (
      <Login
        onLoginSuccess={(u) => setUser(u)}
        goToRegister={() => setView("register")}
      />
    );
  }

  const isStaff = user.role === "admin" || user.role === "officer";

  return (
    <div>
      <div className="gov-header">
        <div>
          <h1>Government of Khyber Pakhtunkhwa</h1>
          <div className="subtitle">Digital Citizen Service Center</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div>{user.full_name} ({user.role})</div>
          <button className="btn btn-sm btn-outline-light mt-1" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {isStaff ? <AdminDashboard /> : <ComplaintForm />}
    </div>
  );
}

export default App;
