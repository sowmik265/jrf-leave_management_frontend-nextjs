"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axiosInstance from "@/utils/axios";

const toNumber = (val) => {
  const n = Number(val);
  return Number.isNaN(n) ? 0 : n;
};

const getRemainingColorClass = (pct) => {
  if (pct >= 50) return "text-green-500";
  if (pct >= 20) return "text-yellow-400";
  return "text-red-500";
};

const getProgressClass = (pct) => {
  if (pct >= 50) return "progress-success";
  if (pct >= 20) return "progress-warning";
  return "progress-error";
};

export default function LeaveBalancesUserList() {
  const [users, setUsers] = useState([]);
  const [summaries, setSummaries] = useState({}); // { [userId]: { totalQuota, used, remaining, remainingPct, hasBalances } }

  const [loading, setLoading] = useState(true);
  const [summariesLoading, setSummariesLoading] = useState(false);

  // Filters & pagination
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("card"); // "card" | "list"

  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const perPage = 9; // matches backend default

  const loadUsers = async (page = 1) => {
    try {
      setLoading(true);

      const params = {
        page,
        per_page: perPage,
      };

      if (search.trim()) {
        params.search = search.trim();
      }

      if (statusFilter !== "all") {
        params.status = statusFilter;
      }

      const res = await axiosInstance.get("/api/users", { params });

      // Laravel pagination structure: data, current_page, last_page, total
      const rawUsers = res.data?.data || [];

      // Exclude admins from leave balance view
      const filteredUsers = rawUsers.filter((u) => u.role !== "admin");

      setUsers(filteredUsers);
      setCurrentPage(res.data?.current_page || 1);
      setLastPage(res.data?.last_page || 1);
      setTotalUsers(res.data?.total || filteredUsers.length);

      // After setting the users for this page, load their summaries
      await loadSummaries(filteredUsers);
    } catch (error) {
      console.error("Error loading users:", error);
      alert("Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  const loadSummaries = async (pageUsers) => {
    try {
      setSummariesLoading(true);
      const temp = {};

      await Promise.all(
        pageUsers.map(async (user) => {
          try {
            const res = await axiosInstance.get(
              `/api/users/${user.id}/leave-balances`
            );
            const balances = res.data || [];

            if (!balances.length) {
              temp[user.id] = {
                totalQuota: 0,
                used: 0,
                remaining: 0,
                remainingPct: 100,
                hasBalances: false,
              };
              return;
            }

            let totalQuota = 0;
            let used = 0;
            let remaining = 0;

            balances.forEach((b) => {
              const t = toNumber(b.total_quota);
              const u = toNumber(b.used_quota);
              const r = toNumber(b.remaining_quota);

              totalQuota += t;
              used += u;
              remaining += r;
            });

            const remainingPct =
              totalQuota > 0 ? Math.round((remaining / totalQuota) * 100) : 100;

            temp[user.id] = {
              totalQuota,
              used,
              remaining,
              remainingPct,
              hasBalances: totalQuota > 0,
            };
          } catch (err) {
            console.error(`Failed to load balances for user ${user.id}:`, err);
            temp[user.id] = {
              totalQuota: 0,
              used: 0,
              remaining: 0,
              remainingPct: 100,
              hasBalances: false,
            };
          }
        })
      );

      setSummaries(temp);
    } finally {
      setSummariesLoading(false);
    }
  };

  useEffect(() => {
    // initial load
    loadUsers(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApplyFilters = () => {
    // When filters/search change, reload from page 1
    loadUsers(1);
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > lastPage || page === currentPage) return;
    loadUsers(page);
  };

  const renderCardView = () => {
    if (!users.length) {
      return (
        <div className="text-center text-sm text-base-content/60">
          No users found for the selected filters.
        </div>
      );
    }

    return (
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {users.map((user) => {
          const summary = summaries[user.id] || {
            totalQuota: 0,
            used: 0,
            remaining: 0,
            remainingPct: 100,
            hasBalances: false,
          };

          const radialColorClass = getRemainingColorClass(summary.remainingPct);

          return (
            <div
              key={user.id}
              className="card bg-base-100 shadow-xl border flex flex-col"
            >
              <div className="card-body flex flex-col gap-4">
                {/* Header: user info */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="card-title text-lg">
                      {user.name || "Unnamed User"}
                    </h3>
                    <p className="text-xs text-base-content/70">{user.email}</p>
                    <span className="badge badge-outline badge-sm mt-2 capitalize">
                      {user.designation || "No Designation"}
                    </span>
                  </div>

                  {/* Status badge */}
                  <div>
                    {summary.hasBalances ? (
                      <span className="badge badge-success badge-sm">
                        Assigned
                      </span>
                    ) : (
                      <span className="badge badge-warning badge-sm">
                        Not Assigned
                      </span>
                    )}
                  </div>
                </div>

                {/* Middle: metrics + circular progress */}
                <div className="flex items-center justify-between gap-4">
                  {/* Metrics */}
                  <div className="flex-1 grid grid-cols-1 gap-2 text-sm">
                    <div>
                      <div className="text-xs text-base-content/70">
                        Total Quota
                      </div>
                      <div className="font-semibold">
                        {summary.totalQuota} days
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-base-content/70">Used</div>
                      <div className="font-semibold">{summary.used} days</div>
                    </div>
                    <div>
                      <div className="text-xs text-base-content/70">
                        Remaining
                      </div>
                      <div className="font-semibold">
                        {summary.remaining} days
                      </div>
                    </div>
                  </div>

                  {/* Circular progress */}
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className={`radial-progress ${radialColorClass} transition-all duration-500`}
                      style={{
                        "--value": summary.remainingPct,
                        "--size": "4.5rem",
                        "--thickness": "8px",
                      }}
                    >
                      <span className="text-xs font-semibold">
                        {summary.remainingPct}%
                      </span>
                    </div>
                    <span className="text-[10px] text-base-content/60 text-center">
                      Remaining of all assigned leaves
                    </span>
                  </div>
                </div>

                {/* Footer: action */}
                <div className="card-actions justify-end mt-2">
                  <Link
                    href={`/admin-dashboard/leave-balances/${user.id}`}
                    className="btn btn-sm btn-primary"
                  >
                    {summary.hasBalances ? "Manage Balances" : "Set Balances"}
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderListView = () => {
    if (!users.length) {
      return (
        <div className="text-center text-sm text-base-content/60">
          No users found for the selected filters.
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="table table-zebra w-full">
          <thead>
            <tr>
              <th>#</th>
              <th>User</th>
              <th>Email</th>
              <th>Total Quota</th>
              <th>Used</th>
              <th>Remaining</th>
              <th>Remaining %</th>
              <th>Status</th>
              <th className="text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => {
              const summary = summaries[user.id] || {
                totalQuota: 0,
                used: 0,
                remaining: 0,
                remainingPct: 100,
                hasBalances: false,
              };

              return (
                <tr key={user.id}>
                  <td>{(currentPage - 1) * perPage + (index + 1)}</td>
                  <td className="font-semibold">
                    {user.name || "Unnamed User"}
                  </td>
                  <td>{user.email}</td>
                  <td>{summary.totalQuota}</td>
                  <td>{summary.used}</td>
                  <td>{summary.remaining}</td>
                  <td className="w-40">
                    {summary.totalQuota > 0 ? (
                      <div className="space-y-1">
                        <progress
                          className={`progress w-full ${getProgressClass(
                            summary.remainingPct
                          )}`}
                          value={summary.remaining}
                          max={summary.totalQuota}
                        />
                        <div className="text-xs text-base-content/70">
                          {summary.remainingPct}% remaining
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs text-base-content/50">
                        No quota assigned
                      </span>
                    )}
                  </td>
                  <td>
                    {summary.hasBalances ? (
                      <span className="badge badge-success badge-sm">
                        Assigned
                      </span>
                    ) : (
                      <span className="badge badge-warning badge-sm">
                        Not Assigned
                      </span>
                    )}
                  </td>
                  <td className="text-right">
                    <Link
                      href={`/admin-dashboard/leave-balances/${user.id}`}
                      className="btn btn-xs btn-primary"
                    >
                      {summary.hasBalances ? "Manage" : "Set"}
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const renderPagination = () => {
    if (lastPage <= 1) return null;

    const pages = [];
    for (let p = 1; p <= lastPage; p++) {
      pages.push(p);
    }

    return (
      <div className="flex items-center justify-between mt-6">
        <button
          className="btn btn-sm btn-outline"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage <= 1}
        >
          « Prev
        </button>

        <div className="join">
          {pages.map((p) => (
            <button
              key={p}
              className={`btn btn-sm join-item ${
                p === currentPage ? "btn-active" : ""
              }`}
              onClick={() => handlePageChange(p)}
            >
              {p}
            </button>
          ))}
        </div>

        <button
          className="btn btn-sm btn-outline"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage >= lastPage}
        >
          Next »
        </button>
      </div>
    );
  };

  if (loading) {
    return <div className="p-6 text-center text-lg">Loading...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header + filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          {/* <h2 className="text-2xl font-bold">Leave Balances (Per User)</h2> */}
          <p className="text-sm text-base-content/60">
            Total users: {totalUsers}{" "}
            {summariesLoading && "Updating leave summaries..."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          {/* Search */}
          <input
            type="text"
            className="input input-sm input-bordered w-40 md:w-60"
            placeholder="Search name, email, job ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {/* Status filter */}
          <select
            className="select select-sm select-bordered w-32"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
          </select>

          {/* Apply */}
          <button
            className="btn btn-sm btn-primary"
            type="button"
            onClick={handleApplyFilters}
          >
            Apply
          </button>

          {/* View toggle */}
          <div className="btn-group btn-group-sm ml-2">
            <button
              className={`btn ${viewMode === "card" ? "btn-active" : ""}`}
              onClick={() => setViewMode("card")}
              type="button"
            >
              Cards
            </button>
            <button
              className={`btn ${viewMode === "list" ? "btn-active" : ""}`}
              onClick={() => setViewMode("list")}
              type="button"
            >
              List
            </button>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      {viewMode === "card" ? renderCardView() : renderListView()}

      {/* PAGINATION */}
      {renderPagination()}
    </div>
  );
}
