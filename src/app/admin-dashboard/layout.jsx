"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import axiosInstance from "@/utils/axios";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  ChartLine,
  ClipboardPen,
  LayoutDashboard,
  ListCollapse,
  LogOut,
  Scale,
  Settings,
  Users,
} from "lucide-react";

const AdminLayout = ({ children }) => {
  const pathname = usePathname();

  const getPageTitle = () => {
    if (pathname === "/admin-dashboard") return "Dashboard";
    if (pathname.startsWith("/admin-dashboard/users")) return "Manage Users";
    if (pathname.startsWith("/admin-dashboard/leave-types"))
      return "Leave Types";
    if (pathname.startsWith("/admin-dashboard/leave-balances"))
      return "Leave Balances (Per User)";
    if (pathname.startsWith("/admin-dashboard/leave-requests"))
      return "Leave Requests";
    if (pathname.startsWith("/admin-dashboard/analytics")) return "Analytics";
    if (pathname.startsWith("/admin-dashboard/settings")) return "Settings";
    return "Admin Dashboard";
  };

  const router = useRouter();

  const handleLogout = async () => {
    try {
      await axiosInstance.post("/api/logout");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="drawer lg:drawer-open">
      <input id="my-drawer-4" type="checkbox" className="drawer-toggle" />
      <div className="drawer-content">
        {/* Navbar */}
        <nav className="navbar w-full bg-base-300">
          <label
            htmlFor="my-drawer-4"
            aria-label="open sidebar"
            className="btn btn-square btn-ghost"
          >
            {/* Sidebar toggle icon */}

            {/* <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeWidth="2"
                fill="none"
                stroke="currentColor"
                className="my-1.5 inline-block size-4"
              >
                <path d="M4 4m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z"></path>
                <path d="M9 4v16"></path>
                <path d="M14 10l2 2l-2 2"></path>
              </svg> */}
            <ListCollapse />

            {/* <p>hello</p> */}
          </label>
          <div className="px-4 text-2xl font-bold">{getPageTitle()}</div>
        </nav>
        {/* Page content here */}
        <div className="p-4">{children}</div>
      </div>

      <div className="drawer-side is-drawer-close:overflow-visible">
        <label
          htmlFor="my-drawer-4"
          aria-label="close sidebar"
          className="drawer-overlay"
        ></label>
        <div className="flex min-h-full flex-col items-start bg-base-200 is-drawer-close:w-14 is-drawer-open:w-64">
          {/* Sidebar content here */}
          <ul className="menu w-full grow">
            {/* Dashboard */}
            <li>
              <Link
                href="/admin-dashboard"
                className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                data-tip="Dashboard"
              >
                {/* <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeWidth="2"
                  fill="none"
                  stroke="currentColor"
                  className="my-1.5 inline-block size-4"
                >
                  <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"></path>
                  <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                </svg> */}
                <LayoutDashboard />
                <span className="is-drawer-close:hidden">Dashboard</span>
              </Link>
            </li>

            {/* Manage Users */}
            <li>
              <Link
                href="/admin-dashboard/users"
                className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                data-tip="Manage Users"
              >
                <Users />
                {/* <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeWidth="2"
                  fill="none"
                  stroke="currentColor"
                  className="my-1.5 inline-block size-4"
                >
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"></path>
                </svg> */}
                <span className="is-drawer-close:hidden">Manage Users</span>
              </Link>
            </li>

            {/* NEW — Leave Types */}
            <li>
              <Link
                href="/admin-dashboard/leave-types"
                className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                data-tip="Leave Types"
              >
                <ClipboardPen />
                {/* <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeWidth="2"
                  fill="none"
                  stroke="currentColor"
                  className="my-1.5 inline-block size-4"
                >
                  <path d="M4 4h16v16H4z" />
                  <path d="M8 2v4" />
                  <path d="M16 2v4" />
                </svg> */}
                <span className="is-drawer-close:hidden">Leave Types</span>
              </Link>
            </li>

            {/* Leave Balances */}
            <li>
              <Link
                href="/admin-dashboard/leave-balances"
                className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                data-tip="Leave Balances"
              >
                <Scale />
                {/* <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  className="my-1.5 inline-block size-4"
                >
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4z" />
                  <path d="M3 20v-2c0-2.67 5.33-4 9-4s9 1.33 9 4v2" />
                </svg> */}
                <span className="is-drawer-close:hidden">Leave Balances</span>
              </Link>
            </li>

            {/* Leave Requests */}
            <li>
              <Link
                href="/admin-dashboard/leave-requests"
                className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                data-tip="Leave Requests"
              >
                <CalendarClock />
                {/* <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  className="my-1.5 inline-block size-4"
                >
                  <path d="M19 7l-7 7-7-7" />
                </svg> */}
                <span className="is-drawer-close:hidden">Leave Requests</span>
              </Link>
            </li>

            {/* Analytics */}
            <li>
              <Link
                // href="/admin-dashboard/analytics"
                href="#"
                className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                data-tip="Analytics"
              >
                <ChartLine />
                {/* <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeWidth="2"
                  fill="none"
                  stroke="currentColor"
                  className="my-1.5 inline-block size-4"
                >
                  <path d="M3 19h18M5 13h14M9 7h6"></path>
                </svg> */}
                <span className="is-drawer-close:hidden">Analytics</span>
              </Link>
            </li>

            {/* Settings */}
            <li>
              <Link
                // href="/admin-dashboard/settings"
                href="#"
                className="is-drawer-close:tooltip is-drawer-close:tooltip-right"
                data-tip="Settings"
              >
                {/* <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeWidth="2"
                  fill="none"
                  stroke="currentColor"
                  className="my-1.5 inline-block size-4"
                >
                  <path d="M20 7h-9"></path>
                  <path d="M14 17H5"></path>
                  <circle cx="17" cy="17" r="3"></circle>
                  <circle cx="7" cy="7" r="3"></circle>
                </svg> */}
                <Settings />
                <span className="is-drawer-close:hidden">Settings</span>
              </Link>
            </li>

            {/* Logout */}
            <li>
              <button
                onClick={handleLogout}
                className="is-drawer-close:tooltip is-drawer-close:tooltip-right btn btn-error"
                data-tip="Logout"
              >
                <LogOut className="my-1.5 inline-block size-4"/>
                {/* <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeWidth="2"
                  fill="none"
                  stroke="currentColor"
                  className="my-1.5 inline-block size-4"
                >
                  <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                </svg> */}
                <span className="is-drawer-close:hidden">Logout</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
