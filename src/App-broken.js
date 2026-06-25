import React, { useEffect, useState } from "react";
import axios from "axios";
import Login from "./Login";
import ComplaintForm from "./ComplaintForm";

function App() {

const [role, setRole] = useState("");

const [citizens, setCitizens] = useState([]);

const [form, setForm] = useState({
name: "",
email: "",
city: ""
});

useEffect(() => {

```
if (role === "admin") {
  fetchCitizens();
}
```

}, [role]);

const fetchCitizens = async () => {

```
try {

  const res = await axios.get("http://localhost:5000/api/citizens");

  setCitizens(res.data);

} catch (error) {

  console.log(error);

}
```

};

const handleChange = (e) => {

```
setForm({
  ...form,
  [e.target.name]: e.target.value
});
```

};

const addCitizen = async () => {

```
try {

  await axios.post(
    "http://localhost:5000/api/citizens",
    form
  );

  setForm({
    name: "",
    email: "",
    city: ""
  });

  fetchCitizens();

} catch (error) {

  console.log(error);

}
```

};

const deleteCitizen = async (id) => {

```
try {

  await axios.delete(
    `http://localhost:5000/api/citizens/${id}`
  );

  fetchCitizens();

} catch (error) {

  console.log(error);

}
```

};

const updateCitizen = async (id) => {

```
const newName = prompt("Enter new name:");
const newEmail = prompt("Enter new email:");
const newCity = prompt("Enter new city:");

if (!newName || !newEmail || !newCity) {
  return;
}

try {

  await axios.put(
    `http://localhost:5000/api/citizens/${id}`,
    {
      name: newName,
      email: newEmail,
      city: newCity
    }
  );

  fetchCitizens();

} catch (error) {

  console.log(error);

}
```

};

if (!role) {

```
return <Login setRole={setRole} />;
```

}

if (role === "user") {

```
return (

  <div className="container mt-4">

    <div className="d-flex justify-content-between">

      <h1>User Dashboard</h1>

      <button
        className="btn btn-danger"
        onClick={() => setRole("")}
      >
        Logout
      </button>

    </div>

    <ComplaintForm />

  </div>

);
```

}

if (role === "admin") {

```
return (

  <div className="container mt-4">

    <div className="d-flex justify-content-between">

      <h1>Admin Dashboard</h1>

      <button
        className="btn btn-danger"
        onClick={() => setRole("")}
      >
        Logout
      </button>

    </div>

    <div className="card p-4 shadow mb-4">

      <h3>Add Citizen</h3>

      <input
        className="form-control mb-2"
        name="name"
        placeholder="Name"
        value={form.name}
        onChange={handleChange}
      />

      <input
        className="form-control mb-2"
        name="email"
        placeholder="Email"
        value={form.email}
        onChange={handleChange}
      />

      <input
        className="form-control mb-2"
        name="city"
        placeholder="City"
        value={form.city}
        onChange={handleChange}
      />

      <button
        className="btn btn-primary"
        onClick={addCitizen}
      >
        Add Citizen
      </button>

    </div>

    <div className="card p-4 shadow">

      <h3>Citizen List</h3>

      <ul className="list-group">

        {citizens.map((c) => (

          <li
            key={c._id}
            className="list-group-item d-flex justify-content-between"
          >

            <span>
              {c.name} | {c.email} | {c.city}
            </span>

            <div>

              <button
                className="btn btn-warning btn-sm me-2"
                onClick={() => updateCitizen(c._id)}
              >
                Edit
              </button>

              <button
                className="btn btn-danger btn-sm"
                onClick={() => deleteCitizen(c._id)}
              >
                Delete
              </button>

            </div>

          </li>

        ))}

      </ul>

    </div>

  </div>

);
```

}

return null;
}

export default App;
