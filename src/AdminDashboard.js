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
const loadComplaints = async () => {
  ...
};

const deleteComplaint = async (id) => {
  ...
};

const totalComplaints = complaints.length;
 {
  try {
    await axios.delete(
      `http://192.168.100.21:31118/api/complaints/${id}`
    );

    loadComplaints();

  } catch (err) {
    console.log(err);
    alert("Delete failed");
  }
};

  const totalComplaints = complaints.length;
  const pendingComplaints = complaints.filter(
    (c) => c.status === "Pending"
  ).length;
  const resolvedComplaints = complaints.filter(
    (c) => c.status === "Resolved"
  ).length;

const resolveComplaint = async (id) => {
  try {
    await axios.put(
      `http://192.168.100.21:31118/api/complaints/${id}`,
      { status: "Resolved" }
    );

    loadComplaints();
  } catch (err) {
    console.log(err);
  }
};

const deleteComplaint = async (id) => {
  if (!window.confirm("Delete this complaint?")) return;

  try {
    await axios.delete(
      `http://192.168.100.21:31118/api/complaints/${id}`
    );

    loadComplaints();
  } catch (err) {
    console.log(err);
  }
};
  return (
    <div className="container mt-4">
      <h1 className="mb-4">Digital E-Governance Service Center
Complaint Management Dashboard</h1>

      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card bg-dark text-white shadow">
            <div className="card-body">
              <h5>Total Complaints</h5>
              <h2>{totalComplaints}</h2>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card bg-info text-white shadow">
            <div className="card-body">
              <h5>Pending Complaints</h5>
              <h2>{pendingComplaints}</h2>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card bg-dark text-white shadow">
            <div className="card-body">
              <h5>Resolved Complaints</h5>
              <h2>{resolvedComplaints}</h2>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow">
<div className="card shadow mb-4">
  <div className="card-body">
    <h4>System Features</h4>

    <ul>
      <li>Citizen Complaint Registration</li>
      <li>Complaint Tracking</li>
      <li>Complaint Management Dashboard</li>
      <li>MongoDB Database Storage</li>
      <li>Docker Containerization</li>
      <li>Kubernetes Deployment</li>
    </ul>

  </div>
</div>
        <div className="card-header bg-dark text-white">
          Complaint Management
        </div>

        <div className="card-body">
          <table className="table table-bordered table-striped">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Category</th>
                <th>Title</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {complaints
.filter(
(c) =>
c.name.toLowerCase().includes(search.toLowerCase()) ||
c.title.toLowerCase().includes(search.toLowerCase())
)
.map((c) => (
                <tr key={c._id}>
                  <td>{c.name}</td>
                  <td>{c.email}</td>
                  <td>{c.category}</td>
                  <td>{c.title}</td>
                  <td>{c.description}</td>
                 <td>
  {new Date(c.date).toLocaleDateString()}
</td>
 <td>
  {c.status === "Resolved" ? (
    <span className="badge bg-success">
      Resolved
    </span>
  ) : (
    <span className="badge bg-warning text-dark">
      Pending
    </span>
  )}
</td>
<td>
  <button
    className="btn btn-success btn-sm me-2"
    onClick={() => resolveComplaint(c._id)}
  >
    Resolve
  </button>

  <button
    className="btn btn-danger btn-sm"
    onClick={() => deleteComplaint(c._id)}
  >
    Delete
  </button>
</td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>

<div className="card shadow mt-4">
  <div className="card-body">
    <h5>Latest Complaint</h5>
    {complaints.length > 0 && (
      <>
        <p><strong>Name:</strong> {complaints[complaints.length-1].name}</p>
        <p><strong>Title:</strong> {complaints[complaints.length-1].title}</p>
      </>
    )}
  </div>
</div>

<footer className="text-center mt-5 text-muted">
  DESC Complaint Management System
  <br />
  Developed by AZS Tech
</footer>
  );
}

export default AdminDashboard;
