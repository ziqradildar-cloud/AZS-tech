import { useState } from "react";

function Login({ setRole }) {

  const [username, setUsername] = useState("");

  const [password, setPassword] = useState("");

  const login = () => {

    if (username === "admin" && password === "admin123") {

      setRole("admin");

    } else if (username === "user" && password === "user123") {

      setRole("user");

    } else {

      alert("Invalid Login");

    }

  };

  return (

    <div className="container mt-5">

      <div className="card p-4 shadow">

        <div className="text-center mb-4">
  <h2>Digital Citizen Service Center</h2>
  <p className="text-muted">
    Smart Complaint Management Portal
  </p>
</div>

        <input
          className="form-control mb-3"
          placeholder="Username"
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          className="form-control mb-3"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          className="btn btn-primary"
          onClick={login}
        >
          Login
        </button>

      </div>

    </div>

  );

}

export default Login;
