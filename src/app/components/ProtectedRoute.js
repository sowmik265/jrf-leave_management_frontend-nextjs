"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/utils/axios";

export default function ProtectedRoute({ children, requiredRole }) {
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Store router in a ref so it doesn't trigger eslint dependency warnings
  const routerRef = useRef(router);
  const requiredRoleRef = useRef(requiredRole);

  useEffect(() => {
    const verify = async () => {
      try {
        const { data } = await axiosInstance.get("/api/user");

        if (requiredRoleRef.current && data.role !== requiredRoleRef.current) {
          routerRef.current.replace("/unauthorized");
          return;
        }

        setLoading(false);
      } catch (err) {
        routerRef.current.replace("/");
      }
    };

    verify();
  }, []); // SAFE: runs once, does not depend on router

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return children;
}
