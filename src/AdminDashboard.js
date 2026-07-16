import React, { useEffect, useState } from "react";
import api from "./api";

function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [user] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    loadComplaints();
    loadDepartments();
  }, []);

  const loadComplaints = async () => {
    try {
      const res = await api.get("/api/complaints");
      setComplaints(res.data);
    } catch (err) {
      setError("Could not load complaints");
    }
  };

  const loadDepartments = async () => {
    try {
      const res = await api.get("/api/complaints/departments");
      setDepartments(res.data);
    } catch (err) {
      // non-fatal
    }
  };

  const resolveComplaint = async (id) => {
    try {
      await api.put(`/api/complaints/${id}`, { status: "Resolved" });
      loadComplaints();
    } catch (err) {
      setError("Could not update complaint");
    }
  };

  const escalateComplaint = async (id) => {
    try {
      await api.put(`/api/complaints/${id}/escalate`);
      loadComplaints();
    } catch (err) {
      setError("Could not escalate complaint");
    }
  };

  const reassignComplaint = async (id, departmentId) => {
    try {
      await api.put(`/api/complaints/${id}/reassign`, { department_id: departmentId });
      loadComplaints();
    } catch (err) {
      setError("Could not reassign complaint");
    }
  };

  const deleteComplaint = async (id) => {
    if (!window.confirm("Delete this complaint?")) return;
    try {
      await api.delete(`/api/complaints/${id}`);
      loadComplaints();
    } catch (err) {
      setError("Delete failed (admin permission required)");
    }
  };

  const totalComplaints = complaints.length;
  const pendingComplaints = complaints.filter((c) => c.status === "Pending").length;
  const resolvedComplaints = complaints.filter((c) => c.status === "Resolved").length;
  const escalatedComplaints = complaints.filter((c) => c.escalated).length;

  const filteredComplaints = complaints.filter(
    (c) =>
      (c.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (c.title || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Complaint Management Dashboard</h2>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row mb-4">
        <div className="col-md-3">
          <div className="gov-card p-3">
            <div className="text-muted">Total</div>
            <h3>{totalComplaints}</h3>
          </div>
        </div>
        <div className="col-md-3">
          <div className="gov-card p-3">
            <div className="text-muted">Pending</div>
            <h3>{pendingComplaints}</h3>
          </div>
        </div>
        <div className="col-md-3">
          <div className="gov-card p-3">
            <div className="text-muted">Resolved</div>
            <h3>{resolvedComplaints}</h3>
          </div>
        </div>
        <div className="col-md-3">
          <div className="gov-card p-3">
            <div className="text-muted">Escalated</div>
            <h3>{escalatedComplaints}</h3>
          </div>
        </div>
      </div>

      <div className="gov-card">
        <div className="p-3 border-bottom">
          <input
            className="form-control"
            placeholder="Search by name or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="table-responsive">
          <table className="table table-bordered mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Department</th>
                <th>Title</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredComplaints.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.department_name}</td>
                  <td>{c.title}</td>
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
                  <td>
                    <div className="d-flex flex-wrap gap-1">
                      <button className="btn btn-success btn-sm" onClick={() => resolveComplaint(c.id)}>
                        Resolve
                      </button>
                      {user?.role === "officer" && !c.escalated && (
                        <button className="btn btn-warning btn-sm" onClick={() => escalateComplaint(c.id)}>
                          Escalate
                        </button>
                      )}
                      {user?.role === "admin" && (
                        <select
                          className="form-select form-select-sm"
                          style={{ width: "auto" }}
                          defaultValue=""
                          onChange={(e) => { if (e.target.value) reassignComplaint(c.id, e.target.value); }}
                        >
                          <option value="">Reassign...</option>
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                      )}
                      {user?.role === "admin" && (
                        <button className="btn btn-danger btn-sm" onClick={() => deleteComplaint(c.id)}>
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <footer className="text-center mt-5 mb-3 text-muted">
        Digital Citizen Service Center — KPK Government IT Department
      </footer>
    </div>
  );
}

export default AdminDashboard;
