"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import axiosInstance from "@/utils/axios";
import ProtectedRoute from "../components/ProtectedRoute";

const UserDashboard = () => {
  const router = useRouter();

  // Logout using Sanctum (cookie-based, no token in localStorage!)
  const handleLogout = async () => {
    try {
      await axiosInstance.post("/api/logout");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      // Always redirect — session is gone server-side
      router.push("/");
      router.refresh(); // Clears any cached page data
    }
  };

  return (
    <ProtectedRoute requiredRole="user">
      <div className="min-h-screen bg-gray-100 flex">
        {/* Sidebar */}
        <div className="w-64 bg-blue-800 text-white p-6 flex flex-col">
          <div className="flex items-center mb-8">
            <Image
              src="/logo.png"
              alt="MyApp Logo"
              width={40}
              height={40}
              className="w-10 h-10 rounded-full border-2 border-white"
            />
            <span className="ml-3 text-2xl font-bold">MyApp</span>
          </div>

          <nav className="flex-1">
            <ul className="space-y-2">
              <li>
                <Link
                  href="/dashboard"
                  className="block py-3 px-4 rounded-lg hover:bg-blue-700 transition duration-200"
                >
                  Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/apply"
                  className="block py-3 px-4 rounded-lg hover:bg-blue-700 transition duration-200"
                >
                  Apply for Leave
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/requests"
                  className="block py-3 px-4 rounded-lg hover:bg-blue-700 transition duration-200"
                >
                  My Leave Requests
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/profile"
                  className="block py-3 px-4 rounded-lg hover:bg-blue-700 transition duration-200"
                >
                  Profile & Settings
                </Link>
              </li>
            </ul>
          </nav>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 mt-auto"
          >
            Logout
          </button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {/* Welcome Header */}
            <div className="bg-white p-8 rounded-2xl shadow-lg mb-8">
              <h1 className="text-3xl font-bold text-gray-800">
                Welcome back!
              </h1>
              <p className="text-gray-600 mt-2">
                Manage your leave requests and view your balance below.
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-linear-to-br from-blue-50 to-blue-100 p-8 rounded-2xl shadow-md text-center">
                <h3 className="text-lg font-semibold text-blue-800">
                  Leave Balance
                </h3>
                <p className="text-5xl font-extrabold text-blue-600 mt-3">10</p>
                <p className="text-sm text-blue-700 mt-1">Days Available</p>
              </div>

              <div className="bg-linear-to-br from-yellow-50 to-yellow-100 p-8 rounded-2xl shadow-md text-center">
                <h3 className="text-lg font-semibold text-yellow-800">
                  Pending Requests
                </h3>
                <p className="text-5xl font-extrabold text-yellow-600 mt-3">
                  2
                </p>
              </div>

              <div className="bg-linear-to-br from-green-50 to-green-100 p-8 rounded-2xl shadow-md text-center">
                <h3 className="text-lg font-semibold text-green-800">
                  Next Leave
                </h3>
                <p className="text-2xl font-bold text-green-600 mt-3">
                  5th - 7th Dec
                </p>
              </div>
            </div>

            {/* Recent Requests Table */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-800">
                  Recent Leave Requests
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <tr className="hover:bg-gray-50 transition">
                      <td className="px-6 py-5 whitespace-nowrap text-sm">
                        5th Nov - 7th Nov
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-sm">
                        Sick Leave
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                          Pending
                        </span>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <Link
                          href="/dashboard/requests"
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          View →
                        </Link>
                      </td>
                    </tr>
                    <tr className="hover:bg-gray-50 transition">
                      <td className="px-6 py-5 whitespace-nowrap text-sm">
                        20th Nov - 22nd Nov
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-sm">
                        Annual Leave
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          Approved
                        </span>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <Link
                          href="/dashboard/requests"
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          View →
                        </Link>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default UserDashboard;
