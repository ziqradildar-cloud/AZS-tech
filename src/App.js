import React, { useState } from "react";
import Login from "./Login";
import AdminDashboard from "./AdminDashboard";
import ComplaintForm from "./ComplaintForm";

function App() {
  const [role, setRole] = useState("");

  if (role === "") {
    return <Login setRole={setRole} />;
  }

  if (role === "admin") {
    return (
      <div>
        <AdminDashboard />

        <div className="container mt-3">
          <button
            className="btn btn-danger"
            onClick={() => setRole("")}
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  if (role === "user") {
    return (
      <div>
        <ComplaintForm />

        <div className="container mt-3">
          <button
            className="btn btn-danger"
            onClick={() => setRole("")}
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return <h1>DESC Portal</h1>;
}

export default App;
