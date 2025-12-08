"use client";

import { useState, useEffect } from "react";
import ProtectedRoute from "@/app/components/ProtectedRoute";
import axiosInstance from "@/utils/axios";
import AddUserModal from "@/app/components/AddUserModal";
import EditUserModal from "@/app/components/EditUserModal";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const fetchUsers = async (page = 1) => {
    try {
      setLoading(true);

      const response = await axiosInstance.get("/api/users", {
        params: {
          page,
          per_page: 10, // Adjust table page size
        },
      });

      setUsers(response.data.data || []);
      setCurrentPage(response.data.current_page);
      setLastPage(response.data.last_page);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchUsers(1);
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await axiosInstance.delete(`/api/users/${id}`);
      fetchUsers(currentPage); // Reload current page
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  // Client-side filtering for the current page
  const filteredUsers = users.filter((user) =>
    `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <ProtectedRoute requiredRole="admin">
      <div className="w-full space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="form-control w-full md:w-96">
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input input-bordered w-full"
            />
          </div>
          <button
            onClick={() => setAddModalOpen(true)}
            className="btn btn-primary"
          >
            Add User
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-base-300">
          <table className="table table-zebra w-full">
            <thead className="bg-base-200 text-sm uppercase tracking-wider">
              <tr>
                <th>Name</th>
                <th>User ID</th>
                <th>Job ID</th>
                <th>Email</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="text-center py-10">
                    Loading users...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="text-center py-10 text-base-content/60"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover">
                    <td className="font-medium">{user.name || "—"}</td>
                    <td>#{user.id}</td>
                    <td>{user.job_id || "—"}</td>
                    <td>{user.email}</td>
                    <td>{user.department || "—"}</td>
                    <td>{user.designation || "—"}</td>
                    <td>
                      <div className="badge badge-outline badge-sm">
                        {user.role}
                      </div>
                    </td>
                    <td>
                      <div
                        className={`badge badge-sm ${
                          user.status === "active"
                            ? "badge-success"
                            : "badge-error"
                        }`}
                      >
                        {user.status}
                      </div>
                    </td>
                    <td>
                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setEditModalOpen(true);
                          }}
                          className="btn btn-ghost btn-xs text-info"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="btn btn-ghost btn-xs text-error"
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

        {/* DaisyUI Pagination */}
        <div className="flex justify-center mt-6">
          <div className="join">
            <button
              className="join-item btn"
              onClick={() => fetchUsers(currentPage - 1)}
              disabled={currentPage === 1 || loading}
            >
              Prev
            </button>

            {[...Array(lastPage)].map((_, index) => {
              const page = index + 1;
              return (
                <button
                  key={page}
                  className={`join-item btn ${
                    page === currentPage ? "btn-active" : ""
                  }`}
                  onClick={() => fetchUsers(page)}
                  disabled={loading}
                >
                  {page}
                </button>
              );
            })}

            <button
              className="join-item btn"
              onClick={() => fetchUsers(currentPage + 1)}
              disabled={currentPage === lastPage || loading}
            >
              Next
            </button>
          </div>
        </div>

        {/* Modals */}
        <AddUserModal
          isOpen={isAddModalOpen}
          onClose={() => setAddModalOpen(false)}
          onSuccess={() => fetchUsers(currentPage)}
        />

        <EditUserModal
          isOpen={isEditModalOpen}
          onClose={() => setEditModalOpen(false)}
          user={selectedUser}
          onSuccess={() => fetchUsers(currentPage)}
        />
      </div>
    </ProtectedRoute>
  );
}
