import React, { useEffect, useState } from "react";
import axios from "axios";

function AdminDashboard() {

  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
    try {
      const res = await axios.get("http://192.168.100.21:31118/api/complaints");
      setComplaints(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const total = complaints.length;
  const pending = complaints.filter(c => c.status === "Pending").length;

  return (
    <div className="container mt-4">

      <h1 className="text-center mb-4">
        DESC Admin Dashboard
      </h1>

      <div className="row mb-4">

        <div className="col-md-4">
          <div className="card shadow p-3 text-center">
            <h5>Total Complaints</h5>
            <h2>{total}</h2>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow p-3 text-center">
            <h5>Pending Complaints</h5>
            <h2>{pending}</h2>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow p-3 text-center">
            <h5>System Status</h5>
            <h2>Active</h2>
          </div>
        </div>

      </div>

      <div className="card shadow p-4">

        <h3 className="mb-3">Complaints</h3>

        <table className="table table-striped table-bordered">

          <thead className="table-dark">
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Category</th>
              <th>Title</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {complaints.map((c) => (
              <tr key={c._id}>
                <td>{c.name}</td>
                <td>{c.email}</td>
                <td>{c.category}</td>
                <td>{c.title}</td>
                <td>{c.status}</td>
              </tr>
            ))}
          </tbody>

        </table>

      </div>

    </div>
  );
}

export default AdminDashboard;
