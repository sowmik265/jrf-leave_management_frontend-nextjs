// // src/app/components/ProtectedRoute.js
// "use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation"; // Use next/navigation instead of next/router
// import axiosInstance from "@/utils/axios"; // Ensure axiosInstance is set up correctly

// const ProtectedRoute = ({ children, requiredRole }) => {
//   const [isAuthenticated, setIsAuthenticated] = useState(false);
//   const [userRole, setUserRole] = useState(null);
//   const router = useRouter();

//   useEffect(() => {
//     const checkAuthentication = async () => {
//       try {
//         // Fetch user info from a protected endpoint
//         const response = await axiosInstance.get("/api/user", {
//           withCredentials: true,
//         });

//         if (response.data) {
//           setIsAuthenticated(true);
//           setUserRole(response.data.role); // Assuming 'role' is part of the user data

//           // Check if the user has the required role for this page
//           if (requiredRole && response.data.role !== requiredRole) {
//             router.push("/unauthorized"); // Redirect if role doesn't match
//           }
//         } else {
//           router.push("/"); // Redirect to login if not authenticated
//         }
//       } catch (error) {
//         router.push("/"); // Redirect to login if there's an error (e.g., session expired)
//       }
//     };

//     checkAuthentication();
//   }, [requiredRole, router]);

//   if (!isAuthenticated) {
//     return <div>Loading...</div>; // Optionally show a loading spinner while checking auth
//   }

//   return <>{children}</>; // Render protected content
// };

// export default ProtectedRoute;

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation"; // Use next/navigation instead of next/router
import axiosInstance from "@/utils/axios"; // Ensure axiosInstance is set up correctly

const ProtectedRoute = ({ children, requiredRole }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null); // Start with null to indicate loading
  const [userRole, setUserRole] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const checkAuthentication = async () => {
      try {
        // Fetch user info from a protected endpoint
        const response = await axiosInstance.get("/api/user", {
          withCredentials: true,
        });

        if (response.data) {
          setIsAuthenticated(true);
          setUserRole(response.data.role); // Assuming 'role' is part of the user data

          // Check if the user has the required role for this page
          if (requiredRole && response.data.role !== requiredRole) {
            router.push("/unauthorized"); // Redirect if role doesn't match
          }
        } else {
          setIsAuthenticated(false); // Set authenticated state to false if no user data
          router.push("/"); // Redirect to login if not authenticated
        }
      } catch (error) {
        setIsAuthenticated(false); // If there's an error (e.g., session expired), consider user as not authenticated
        router.push("/"); // Redirect to login if there's an error (e.g., session expired)
      }
    };

    checkAuthentication();
  }, [requiredRole, router]);

  // Return loading state while authentication is being checked
  if (isAuthenticated === null) {
    return <div>Loading...</div>; // You can add a loading spinner here if preferred
  }

  if (isAuthenticated === false) {
    return null; // Optionally return null or a message if user is not authenticated
  }

  return <>{children}</>; // Render protected content when authenticated and authorized
};

export default ProtectedRoute;
