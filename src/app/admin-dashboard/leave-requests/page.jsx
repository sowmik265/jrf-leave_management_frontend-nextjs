"use client";

import { useState, useEffect } from "react";
import axiosInstance from "@/utils/axios";
import { useRouter } from "next/navigation"; // Use this for navigation

const LeaveRequestPage = () => {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Fetch leave requests when the component mounts
    axiosInstance
      .get("/api/leave-requests")
      .then((response) => {
        setLeaveRequests(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching leave requests:", error);
        setLoading(false);
      });
  }, []);

  const handleApprove = (id) => {
    axiosInstance
      .put(`/api/admin/leave-requests/${id}`, { status: "approved" })
      .then((response) => {
        const updatedRequests = leaveRequests.map((req) =>
          req.id === id ? response.data : req
        );
        setLeaveRequests(updatedRequests);
      })
      .catch((error) => console.error("Error approving leave request:", error));
  };

  const handleReject = (id) => {
    axiosInstance
      .put(`/api/admin/leave-requests/${id}`, { status: "rejected" })
      .then((response) => {
        const updatedRequests = leaveRequests.map((req) =>
          req.id === id ? response.data : req
        );
        setLeaveRequests(updatedRequests);
      })
      .catch((error) => console.error("Error rejecting leave request:", error));
  };

  const handleDelete = (id) => {
    if (!confirm("Are you sure you want to delete this request?")) return;
    axiosInstance
      .delete(`/api/admin/leave-requests/${id}`)
      .then(() => {
        setLeaveRequests(leaveRequests.filter((req) => req.id !== id));
      })
      .catch((error) => console.error("Error deleting leave request:", error));
  };

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <div className="p-6">
      <div className="overflow-x-auto rounded-lg border border-base-300">
        <table className="table table-zebra w-full">
          <thead className="bg-base-200 text-sm uppercase tracking-wider">
            <tr>
              <th>User</th>
              <th>Leave Type</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leaveRequests.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="text-center py-10 text-base-content/70"
                >
                  No leave requests found.
                </td>
              </tr>
            ) : (
              leaveRequests.map((request) => (
                <tr key={request.id}>
                  <td>{request.user.name}</td>
                  <td>{request.leave_type.name}</td>
                  <td>{new Date(request.start_date).toLocaleDateString()}</td>
                  <td>{new Date(request.end_date).toLocaleDateString()}</td>
                  <td>
                    <div
                      className={`badge ${
                        request.status === "approved"
                          ? "badge-success"
                          : request.status === "rejected"
                          ? "badge-error"
                          : "badge-warning"
                      }`}
                    >
                      {request.status}
                    </div>
                  </td>
                  <td className="text-right">
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleApprove(request.id)}
                        className="btn btn-sm btn-primary"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(request.id)}
                        className="btn btn-sm btn-error"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleDelete(request.id)}
                        className="btn btn-sm btn-secondary"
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
    </div>
  );
};

export default LeaveRequestPage;
