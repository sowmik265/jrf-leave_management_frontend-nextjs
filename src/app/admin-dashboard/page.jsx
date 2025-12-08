// app/admin-dashboard/page.jsx
"use client";

import ProtectedRoute from "../components/ProtectedRoute";

const AdminDashboard = () => {
  return (
    <ProtectedRoute requiredRole="admin">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 text-center mt-8">
          Admin Dashboard
        </h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-8">
          <div className="bg-blue-100 p-6 rounded-2xl shadow-md text-center">
            <h3 className="text-lg font-semibold text-blue-800">Total Users</h3>
            <p className="text-4xl font-bold text-blue-600 mt-2">150</p>
          </div>

          <div className="bg-yellow-100 p-6 rounded-2xl shadow-md text-center">
            <h3 className="text-lg font-semibold text-yellow-800">
              Active Users
            </h3>
            <p className="text-4xl font-bold text-yellow-600 mt-2">120</p>
          </div>

          <div className="bg-green-100 p-6 rounded-2xl shadow-md text-center">
            <h3 className="text-lg font-semibold text-green-800">
              System Health
            </h3>
            <p className="text-4xl font-bold text-green-600 mt-2">Good</p>
          </div>
        </div>

        {/* Example Content */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden p-6">
          <h2 className="text-2xl font-bold text-gray-800">Welcome, Admin!</h2>
          <p className="text-gray-600 mt-2">
            Manage system settings and user activity below.
          </p>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default AdminDashboard;
