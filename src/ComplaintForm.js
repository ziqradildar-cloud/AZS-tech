import React, { useState, useEffect } from "react";
import api from "./api";

function ComplaintForm() {
  const [departments, setDepartments] = useState([]);
  const [myComplaints, setMyComplaints] = useState([]);
  const [complaint, setComplaint] = useState({
    name: "",
    email: "",
    category: "",
    title: "",
    description: "",
    department_id: ""
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadDepartments();
    loadMyComplaints();
  }, []);

  const loadDepartments = async () => {
    try {
      const res = await api.get("/api/complaints/departments");
      setDepartments(res.data);
    } catch (err) {
      setError("Could not load departments");
    }
  };

  const loadMyComplaints = async () => {
    try {
      const res = await api.get("/api/complaints");
      setMyComplaints(res.data);
    } catch (err) {
      // non-fatal
    }
  };

  const handleChange = (e) => {
    setComplaint({ ...complaint, [e.target.name]: e.target.value });
  };

  const submitComplaint = async () => {
    setError("");
    setSuccess("");
    if (!complaint.department_id) {
      setError("Please select a department");
      return;
    }
    try {
      await api.post("/api/complaints", complaint);
      setSuccess("Complaint submitted successfully.");
      setComplaint({
        name: "",
        email: "",
        category: "",
        title: "",
        description: "",
        department_id: ""
      });
      loadMyComplaints();
    } catch (err) {
      setError(err.response?.data?.error || "Error submitting complaint");
    }
  };

  return (
    <div className="container mt-4">
      <div className="gov-card p-4 mb-4">
        <h2 className="mb-3">Submit a Complaint</h2>

        {error && <div className="alert alert-danger py-2">{error}</div>}
        {success && <div className="alert alert-success py-2">{success}</div>}

        <input
          className="form-control mb-2"
          name="name"
          placeholder="Full Name"
          value={complaint.name}
          onChange={handleChange}
        />

        <input
          className="form-control mb-2"
          name="email"
          placeholder="Email"
          value={complaint.email}
          onChange={handleChange}
        />

        <select
          className="form-control mb-2"
          name="department_id"
          value={complaint.department_id}
          onChange={handleChange}
        >
          <option value="">Select Department</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>

        <input
          className="form-control mb-2"
          name="category"
          placeholder="Complaint Category"
          value={complaint.category}
          onChange={handleChange}
        />

        <input
          className="form-control mb-2"
          name="title"
          placeholder="Complaint Title"
          value={complaint.title}
          onChange={handleChange}
        />

        <textarea
          className="form-control mb-3"
          name="description"
          placeholder="Complaint Description"
          value={complaint.description}
          onChange={handleChange}
        />

        <button className="btn gov-btn-primary" onClick={submitComplaint}>
          Submit Complaint
        </button>
      </div>

      <div className="gov-card p-4">
        <h3 className="mb-3">My Complaints</h3>

        {myComplaints.length === 0 ? (
          <p className="text-muted">You haven't submitted any complaints yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered mb-0">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Date Submitted</th>
                </tr>
              </thead>
              <tbody>
                {myComplaints.map((c) => (
                  <tr key={c.id}>
                    <td>{c.title}</td>
                    <td>{c.department_name}</td>
                    <td>
                      {c.escalated && (
                        <span className="badge gov-badge-escalated me-1">Escalated</span>
                      )}
                      {c.status === "Resolved" ? (
                        <span className="badge bg-success">Resolved</span>
                      ) : (
                        <span className="badge bg-warning text-dark">{c.status}</span>
                      )}
                    </td>
                    <td>{new Date(c.date).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default ComplaintForm;
