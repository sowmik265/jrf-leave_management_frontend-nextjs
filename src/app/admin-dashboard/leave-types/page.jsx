"use client";

import { useState, useEffect } from "react";
import axiosInstance from "@/utils/axios";
import ProtectedRoute from "@/app/components/ProtectedRoute";
import AddLeaveTypeModal from "@/app/components/AddLeaveTypeModal";
import EditLeaveTypeModal from "@/app/components/EditLeaveTypeModal";

export default function LeaveTypesPage() {
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const fetchLeaveTypes = async () => {
    try {
      const response = await axiosInstance.get("/api/leave-types");
      setLeaveTypes(response.data);
    } catch (err) {
      console.error("Error fetching leave types:", err);
    }
  };

  useEffect(() => {
    Promise.resolve().then(() => fetchLeaveTypes());
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this leave type?")) return;

    try {
      await axiosInstance.delete(`/api/leave-types/${id}`);
      fetchLeaveTypes();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const filtered = leaveTypes.filter((lt) =>
    lt.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <ProtectedRoute requiredRole="admin">
      <div className="w-full space-y-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="form-control w-full md:w-96">
            <input
              type="text"
              placeholder="Search leave types..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input input-bordered w-full"
            />
          </div>

          <button onClick={() => setAddOpen(true)} className="btn btn-primary">
            Add Leave Type
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-base-300">
          <table className="table table-zebra w-full">
            <thead className="bg-base-200 text-sm uppercase tracking-wider">
              <tr>
                <th>Leave Type</th>
                <th>Max Days</th>
                <th>Carry Forward</th>
                <th>Requires Doc</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-10 text-base-content/70"
                  >
                    No leave types found.
                  </td>
                </tr>
              ) : (
                filtered.map((lt) => (
                  <tr key={lt.id} className="hover">
                    <td className="font-medium">{lt.name}</td>
                    <td>{lt.max_days_per_year}</td>
                    <td>
                      <div
                        className={`badge badge-sm ${
                          lt.carry_forward ? "badge-success" : "badge-error"
                        }`}
                      >
                        {lt.carry_forward ? "Yes" : "No"}
                      </div>
                    </td>
                    <td>
                      <div
                        className={`badge badge-sm ${
                          lt.requires_document ? "badge-info" : "badge-ghost"
                        }`}
                      >
                        {lt.requires_document ? "Required" : "No"}
                      </div>
                    </td>
                    <td>
                      <div
                        className={`badge badge-sm ${
                          lt.status === "active"
                            ? "badge-success"
                            : "badge-warning"
                        }`}
                      >
                        {lt.status}
                      </div>
                    </td>
                    <td>
                      <div className="flex gap-3">
                        <button
                          className="btn btn-ghost btn-xs text-info"
                          onClick={() => {
                            setSelectedType(lt);
                            setEditOpen(true);
                          }}
                        >
                          Edit
                        </button>

                        <button
                          className="btn btn-ghost btn-xs text-error"
                          onClick={() => handleDelete(lt.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Modals */}
        <AddLeaveTypeModal
          isOpen={addOpen}
          onClose={() => setAddOpen(false)}
          onSuccess={fetchLeaveTypes}
        />

        <EditLeaveTypeModal
          isOpen={editOpen}
          onClose={() => setEditOpen(false)}
          leaveType={selectedType}
          onSuccess={fetchLeaveTypes}
        />
      </div>
    </ProtectedRoute>
  );
}
