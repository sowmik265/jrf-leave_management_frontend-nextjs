"use client";

import { useState, useEffect, useCallback } from "react";
import axiosInstance from "@/utils/axios";

export default function EditUserModal({ isOpen, onClose, user, onSuccess }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    job_id: "",
    department: "",
    designation: "",
    role: "user",
    status: "pending",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load user data when modal opens
  useEffect(() => {
    if (isOpen && user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        job_id: user.job_id || "",
        department: user.department || "",
        designation: user.designation || "",
        role: user.role || "user",
        status: user.status || "pending",
        password: "",
      });
      setError("");
    }
  }, [isOpen, user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    if (!user) return;

    try {
      setLoading(true);

      await axiosInstance.put(`/api/users/${user.id}`, form);

      onSuccess(); // Refresh the table
      onClose(); // Close modal
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message ||
          "Failed to update user. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Close modal with ESC key
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleKeyDown]);

  if (!isOpen || !user) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
    >
      <div className="bg-white w-full max-w-lg p-6 rounded-lg shadow-lg">
        <h2 className="text-xl font-bold mb-4">Edit User</h2>

        {error && <p className="text-red-600 mb-3">{error}</p>}

        {/* FORM FIELDS */}
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Full Name"
            className="input"
          />

          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
            className="input"
          />

          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="New password (optional)"
            className="input"
          />

          <input
            name="job_id"
            value={form.job_id}
            onChange={handleChange}
            placeholder="Job ID"
            className="input"
          />

          <input
            name="department"
            value={form.department}
            onChange={handleChange}
            placeholder="Department"
            className="input"
          />

          <input
            name="designation"
            value={form.designation}
            onChange={handleChange}
            placeholder="Designation"
            className="input"
          />

          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            className="input"
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>

          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="input"
          >
            <option value="pending">Pending</option>
            <option value="active">Active</option>
          </select>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex justify-end space-x-3 mt-6">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>

          <button
            onClick={handleSave}
            disabled={loading}
            className={`btn-primary ${loading ? "opacity-50" : ""}`}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
