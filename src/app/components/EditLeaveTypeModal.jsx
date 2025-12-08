"use client";

import { useEffect, useState } from "react";
import axiosInstance from "@/utils/axios";

export default function EditLeaveTypeModal({
  isOpen,
  onClose,
  leaveType,
  onSuccess,
}) {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen && leaveType) {
      setForm({ ...leaveType });
      setError("");
    }
  }, [isOpen, leaveType]);

  if (!isOpen || !form) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      await axiosInstance.put(`/api/leave-types/${form.id}`, form);
      onSuccess();
      onClose();
    } catch (err) {
      setError("Update failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-lg p-6 rounded-lg shadow-lg">
        <h2 className="text-xl font-bold mb-4">Edit Leave Type</h2>

        {error && <p className="text-red-600 mb-3">{error}</p>}

        <div className="space-y-4">
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="input input-bordered w-full"
          />

          <textarea
            name="description"
            value={form.description || ""}
            onChange={handleChange}
            className="textarea textarea-bordered w-full"
          />

          <input
            name="max_days_per_year"
            type="number"
            value={form.max_days_per_year}
            onChange={handleChange}
            className="input input-bordered w-full"
          />

          <label className="label cursor-pointer">
            <span>Carry Forward?</span>
            <input
              type="checkbox"
              name="carry_forward"
              checked={form.carry_forward}
              onChange={handleChange}
              className="checkbox"
            />
          </label>

          <label className="label cursor-pointer">
            <span>Requires Document?</span>
            <input
              type="checkbox"
              name="requires_document"
              checked={form.requires_document}
              onChange={handleChange}
              className="checkbox"
            />
          </label>

          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="select select-bordered w-full"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button className="btn" onClick={onClose}>
            Cancel
          </button>

          <button
            className={`btn btn-primary ${loading ? "loading" : ""}`}
            onClick={handleSave}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
