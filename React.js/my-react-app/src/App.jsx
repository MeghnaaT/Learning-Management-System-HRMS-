import React, { useEffect, useState } from "react";
import "./App.css";

function App() {

  const api = "http://localhost:3000/users";

  const [users, setUsers] = useState([]);

  const [formData, setFormData] = useState({
    id: "",
    name: "",
    email: "",
    phone: "",
    age: ""
  });

  const [errors, setErrors] = useState({});


  // ================= HTML CHECK FUNCTION =================
  const containsHTML = (str) => {
    const regex = /<[^>]*>/;
    return regex.test(str);
  };


  // ================= GET USERS =================
  const getUsers = async () => {
    try {
      const res = await fetch(api);
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.log("Error fetching users", err);
    }
  };

  useEffect(() => {
    getUsers();
  }, []);


  // ================= HANDLE CHANGE =================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });

    validateField(name, value);
  };


  // ================= FIELD VALIDATION =================
  const validateField = (name, value) => {
    let errorMsg = "";

    if (name === "name") {
      if (!value.trim()) {
        errorMsg = "Name is required";
      } else if (containsHTML(value)) {
        errorMsg = "HTML tags are not allowed";
      }
    }

    if (name === "email") {
      if (!value.trim()) {
        errorMsg = "Email is required";
      } else if (!/\S+@\S+\.\S+/.test(value)) {
        errorMsg = "Invalid email";
      }
    }

    if (name === "phone") {
      if (!value.trim()) {
        errorMsg = "Phone is required";
      } else if (!/^\d{10}$/.test(value)) {
        errorMsg = "Phone must be 10 digits";
      }
    }

    if (name === "age") {
      const age = Number(value);

      if (!value) {
        errorMsg = "Age is required";
      } else if (age < 1 || age > 120) {
        errorMsg = "Invalid age";
      }
    }

    setErrors((prev) => ({
      ...prev,
      [name]: errorMsg
    }));
  };


  // ================= FORM VALIDATION =================
  const validateForm = () => {

    let newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (containsHTML(formData.name)) {
      newErrors.name = "HTML tags not allowed";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Invalid email";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone is required";
    } else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = "Phone must be 10 digits";
    }

    const age = Number(formData.age);
    if (!formData.age) {
      newErrors.age = "Age is required";
    } else if (age < 1 || age > 120) {
      newErrors.age = "Invalid age";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };


  // ================= ADD USER =================
  const addUser = async () => {

    if (!validateForm()) return;

    await fetch(api, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        age: formData.age
      })
    });

    clearForm();
    getUsers();
  };


  // ================= EDIT USER =================
  const editUser = (user) => {
    setFormData(user);
  };


  // ================= UPDATE USER =================
  const updateUser = async () => {

    if (!validateForm()) return;

    await fetch(`${api}/${formData.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        age: formData.age
      })
    });

    clearForm();
    getUsers();
  };


  // ================= DELETE USER =================
  const deleteUser = async (id) => {
    await fetch(`${api}/${id}`, {
      method: "DELETE"
    });
    getUsers();
  };


  // ================= CLEAR FORM =================
  const clearForm = () => {
    setFormData({
      id: "",
      name: "",
      email: "",
      phone: "",
      age: ""
    });
    setErrors({});
  };


  return (

    <div className="container">

      <h1>User CRUD App</h1>

      {/* FORM */}
      <div>

        <input
          type="text"
          name="name"
          placeholder="Enter Name"
          value={formData.name}
          onChange={handleChange}
        />
        {errors.name && <p className="error">{errors.name}</p>}

        <input
          type="email"
          name="email"
          placeholder="Enter Email"
          value={formData.email}
          onChange={handleChange}
        />
        {errors.email && <p className="error">{errors.email}</p>}

        <input
          type="text"
          name="phone"
          placeholder="Enter Phone"
          value={formData.phone}
          onChange={handleChange}
        />
        {errors.phone && <p className="error">{errors.phone}</p>}

        <input
          type="number"
          name="age"
          placeholder="Enter Age"
          value={formData.age}
          onChange={handleChange}
        />
        {errors.age && <p className="error">{errors.age}</p>}

        <br /><br />

        <button onClick={addUser}>Add User</button>
        <button onClick={updateUser}>Update User</button>

      </div>

      {/* TABLE */}
      <table border="1" style={{ marginTop: "20px" }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Age</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.phone}</td>
              <td>{user.age}</td>

              <td>
                <button onClick={() => editUser(user)}>Edit</button>
                <button onClick={() => deleteUser(user.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>

      </table>

    </div>
  );
}

export default App;