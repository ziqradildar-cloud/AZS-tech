import React, { useState } from "react";
import axios from "axios";

function ComplaintForm() {

  const [complaint, setComplaint] = useState({
    name: "",
    email: "",
    category: "",
    title: "",
    description: ""
  });

  const handleChange = (e) => {
    setComplaint({
      ...complaint,
      [e.target.name]: e.target.value
    });
  };

  const submitComplaint = async () => {
  try {
    await axios.post("http://192.168.100.21:31118/api/complaints", complaint)

    alert("Complaint submitted successfully");

    setComplaint({
      name: "",
      email: "",
      category: "",
      title: "",
      description: ""
    });
  } catch (error) {
    console.log(error);
    alert("Error submitting complaint");
  }
};

  return (

    <div className="container mt-4">

      <div className="card p-4 shadow">

        <h2>User Complaint Form</h2>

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

        <button
          className="btn btn-success"
          onClick={submitComplaint}
        >
          Submit Complaint
        </button>

      </div>

    </div>

  );

}

export default ComplaintForm;
