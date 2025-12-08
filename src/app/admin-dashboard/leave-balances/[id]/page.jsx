"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import axiosInstance from "@/utils/axios";

const toNumber = (val) => {
  const n = Number(val);
  return Number.isNaN(n) ? 0 : n;
};

// Get Tailwind color class based on remaining percentage
const getRemainingColorClass = (pct) => {
  if (pct >= 50) return "text-green-500";
  if (pct >= 20) return "text-yellow-400";
  return "text-red-500";
};

export default function AssignLeaveBalancePage() {
  const { id } = useParams();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [balances, setBalances] = useState([]); // from API
  const [editTotals, setEditTotals] = useState({}); // per leave_type_id
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;

    const loadData = async () => {
      try {
        // 1. User
        const userRes = await axiosInstance.get(`/api/users/${id}`);
        setUser(userRes.data);

        // 2. Leave types
        const typesRes = await axiosInstance.get("/api/leave-types");
        setLeaveTypes(typesRes.data || []);

        // 3. Existing balances
        const balRes = await axiosInstance.get(
          `/api/users/${id}/leave-balances`
        );
        setBalances(balRes.data || []);
      } catch (err) {
        console.error("Error loading leave balance data:", err);
        alert("Failed to load leave balance data.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const getBalanceForType = (leaveTypeId) =>
    balances.find((b) => b.leave_type_id === leaveTypeId);

  // Aggregate totals for summary card
  const summary = useMemo(() => {
    let totalQuota = 0;
    let used = 0;
    let remaining = 0;

    leaveTypes.forEach((lt) => {
      const bal = getBalanceForType(lt.id);
      const assignedTotal = toNumber(
        editTotals[lt.id] ?? (bal ? bal.total_quota : 0)
      );
      const usedDays = toNumber(bal?.used_quota ?? 0);
      const rem = Math.max(assignedTotal - usedDays, 0);

      totalQuota += assignedTotal;
      used += usedDays;
      remaining += rem;
    });

    const remainingPct =
      totalQuota > 0 ? Math.round((remaining / totalQuota) * 100) : 100;

    return {
      totalQuota,
      used,
      remaining,
      remainingPct,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaveTypes, balances, editTotals]);

  const handleQuotaChange = (leaveTypeId, value) => {
    setEditTotals((prev) => ({
      ...prev,
      [leaveTypeId]: value,
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      // Build payload for Laravel controller
      const payloadBalances = leaveTypes
        .map((lt) => {
          const bal = getBalanceForType(lt.id);
          const assignedTotal = toNumber(
            editTotals[lt.id] ?? (bal ? bal.total_quota : 0)
          );

          return {
            leave_type_id: lt.id,
            total_quota: assignedTotal,
          };
        })
        .filter((item) => item.total_quota >= 0); // keep all; you can change to > 0 if desired

      if (!payloadBalances.length) {
        alert("Please set at least one leave quota before saving.");
        setSaving(false);
        return;
      }

      await axiosInstance.post(`/api/users/${id}/leave-balances`, {
        balances: payloadBalances,
      });

      alert("Leave balances updated successfully.");

      // Reload balances to sync used/remaining from server
      const balRes = await axiosInstance.get(`/api/users/${id}/leave-balances`);
      setBalances(balRes.data || []);
      setEditTotals({});
    } catch (err) {
      console.error("Error saving leave balances:", err);
      alert("Failed to save leave balances.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-center">Loading...</div>;
  }

  if (!user) {
    return <div className="p-6 text-center">User not found.</div>;
  }

  const radialColorClass = getRemainingColorClass(summary.remainingPct);

  return (
    <div className="p-6 space-y-6">
      {/* Top bar with back button */}
      <div className="flex items-center justify-between gap-4">
        <button
          className="btn btn-outline btn-sm"
          type="button"
          onClick={() => router.push("/admin-dashboard/leave-balances")}
        >
          ← Back to Leave Balances
        </button>
        <h1 className="text-2xl font-bold">
          Leave Balances – {user.name || user.email}
        </h1>
      </div>

      {/* USER SUMMARY CARD + CIRCULAR PROGRESS */}
      <div className="card bg-base-100 shadow-xl border">
        <div className="card-body flex flex-col md:flex-row gap-6 items-center justify-between">
          {/* Left: user info and totals */}
          <div className="flex-1 w-full">
            <h2 className="card-title mb-2">
              {user.name || "Unnamed User"}
              <span className="badge badge-outline ml-2 capitalize">
                {user.role}
              </span>
            </h2>
            <p className="text-sm text-base-content/70 mb-2">{user.email}</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <div>
                <div className="text-sm text-base-content/70">Total Quota</div>
                <div className="text-xl font-semibold">
                  {summary.totalQuota} days
                </div>
              </div>
              <div>
                <div className="text-sm text-base-content/70">Used</div>
                <div className="text-xl font-semibold">{summary.used} days</div>
              </div>
              <div>
                <div className="text-sm text-base-content/70">Remaining</div>
                <div className="text-xl font-semibold">
                  {summary.remaining} days
                </div>
              </div>
            </div>
          </div>

          {/* Right: circular progress */}
          <div className="flex flex-col items-center justify-center gap-2">
            <div
              className={`radial-progress ${radialColorClass} transition-all duration-500`}
              style={{
                "--value": summary.remainingPct,
                "--size": "6rem",
                "--thickness": "10px",
              }}
            >
              <span className="text-sm font-semibold">
                {summary.remainingPct}%
              </span>
            </div>
            <span className="text-xs text-base-content/70">
              Remaining of total yearly quota
            </span>
          </div>
        </div>
      </div>

      {/* DETAILED TABLE PER LEAVE TYPE */}
      <div className="card bg-base-100 shadow-xl border">
        <div className="card-body">
          <h2 className="card-title mb-4">Leave Type Breakdown</h2>

          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>Leave Type</th>
                  <th>Max Days / Year</th>
                  <th>Assigned</th>
                  <th>Used</th>
                  <th>Remaining</th>
                  <th>Remaining %</th>
                  <th>Set New Quota</th>
                </tr>
              </thead>
              <tbody>
                {leaveTypes.map((lt) => {
                  const bal = getBalanceForType(lt.id);
                  const assignedTotal = toNumber(
                    editTotals[lt.id] ?? (bal ? bal.total_quota : 0)
                  );
                  const usedDays = toNumber(bal?.used_quota ?? 0);
                  const remainingDays = Math.max(assignedTotal - usedDays, 0);
                  const remainingPct =
                    assignedTotal > 0
                      ? Math.round((remainingDays / assignedTotal) * 100)
                      : 0;
                  const rowColorClass = getRemainingColorClass(remainingPct);

                  return (
                    <tr key={lt.id}>
                      <td>
                        <div className="font-semibold">{lt.name}</div>
                        {lt.description && (
                          <div className="text-xs text-base-content/60">
                            {lt.description}
                          </div>
                        )}
                      </td>

                      <td>{lt.max_days_per_year ?? "-"}</td>

                      <td>{assignedTotal}</td>

                      <td>{usedDays}</td>

                      <td>{remainingDays}</td>

                      <td className="w-48">
                        {assignedTotal > 0 ? (
                          <div className="space-y-1">
                            <progress
                              className={`progress w-full transition-all duration-500 ${
                                rowColorClass === "text-green-500"
                                  ? "progress-success"
                                  : rowColorClass === "text-yellow-400"
                                  ? "progress-warning"
                                  : "progress-error"
                              }`}
                              value={remainingDays}
                              max={assignedTotal}
                            />
                            <div className="text-xs text-base-content/70">
                              {remainingPct}% remaining
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-base-content/50">
                            No quota assigned
                          </span>
                        )}
                      </td>

                      <td className="w-40">
                        <input
                          type="number"
                          min="0"
                          className="input input-bordered input-sm w-full"
                          value={
                            editTotals[lt.id] ?? (bal ? bal.total_quota : "")
                          }
                          onChange={(e) =>
                            handleQuotaChange(lt.id, e.target.value)
                          }
                          placeholder="Set days"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              className={`btn btn-primary ${saving ? "btn-disabled" : ""}`}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Balances"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
