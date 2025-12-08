"use client";

import { useState } from "react";
import axiosInstance from "@/utils/axios";

export default function AddUserModal({ isOpen, onClose, onUserAdded }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    job_id: "",
    department: "",
    designation: "",
    role: "user",
    status: "pending",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      await axiosInstance.post("/api/users", form);
      onUserAdded(); // refresh user list in parent
      onClose();
    } catch (err) {
      console.error(err);
      setError("Failed to create user.");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-lg p-6 rounded-lg shadow-lg">
        <h2 className="text-xl font-bold mb-4">Add New User</h2>

        {error && <p className="text-red-600 mb-3">{error}</p>}

        <div className="space-y-4">
          <input
            name="name"
            placeholder="Full Name"
            className="input"
            onChange={handleChange}
          />
          <input
            name="email"
            placeholder="Email"
            className="input"
            onChange={handleChange}
          />
          <input
            name="password"
            placeholder="Password"
            type="password"
            className="input"
            onChange={handleChange}
          />
          <input
            name="job_id"
            placeholder="Job ID"
            className="input"
            onChange={handleChange}
          />
          <input
            name="department"
            placeholder="Department"
            className="input"
            onChange={handleChange}
          />
          <input
            name="designation"
            placeholder="Designation"
            className="input"
            onChange={handleChange}
          />

          <select name="role" className="input" onChange={handleChange}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>

          <select name="status" className="input" onChange={handleChange}>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
          </select>
        </div>

        <div className="flex justify-end space-x-3 mt-6">
          <button onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button onClick={handleSubmit} className="btn-primary">
            Create User
          </button>
        </div>
      </div>
    </div>
  );
}
