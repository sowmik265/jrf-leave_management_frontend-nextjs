// // import axios from "axios";

// // const axiosInstance = axios.create({
// //   baseURL: "http://192.168.7.103:9000",
// //   withCredentials: true,
// //   headers: {
// //     Accept: "application/json",
// //     "Content-Type": "application/json",
// //     "X-Requested-With": "XMLHttpRequest",
// //   },
// // });

// // // FIX: Only run interceptor in the browser
// // if (typeof window !== "undefined") {
// //   axiosInstance.interceptors.request.use((config) => {
// //     const cookieString = document.cookie;
// //     const match = cookieString.match(/XSRF-TOKEN=([^;]*)/);

// //     if (match && match[1]) {
// //       config.headers["X-XSRF-TOKEN"] = decodeURIComponent(match[1]);
// //     }

// //     return config;
// //   });
// // }

// // export default axiosInstance;

// import axios from "axios";

// // Create an axios instance
// const axiosInstance = axios.create({
//   baseURL: "http://192.168.7.103:9000", // API base URL
//   withCredentials: true, // Ensures cookies are sent with requests
//   headers: {
//     Accept: "application/json",
//     "Content-Type": "application/json",
//     "X-Requested-With": "XMLHttpRequest", // Typical header for AJAX requests
//   },
// });

// // Run the interceptor only on the client-side (in the browser)
// if (typeof window !== "undefined") {
//   // Request interceptor to attach the CSRF token to headers
//   axiosInstance.interceptors.request.use((config) => {
//     const cookieString = document.cookie;
//     const match = cookieString.match(/XSRF-TOKEN=([^;]*)/); // Extract CSRF token

//     if (match && match[1]) {
//       config.headers["X-XSRF-TOKEN"] = decodeURIComponent(match[1]); // Attach token
//     }

//     return config; // Continue with the request
//   });

//   // Response interceptor to handle 401 Unauthorized globally
//   axiosInstance.interceptors.response.use(
//     (response) => response, // If the response is successful, return it
//     (error) => {
//       if (error.response && error.response.status === 401) {
//         // Redirect to login page if the response is 401 (Unauthorized)
//         window.location.href = "/"; // Adjust to your login route
//       }
//       return Promise.reject(error); // Reject the error for other cases
//     }
//   );
// }

// export default axiosInstance;

import axios from "axios";

// Create axios instance
const axiosInstance = axios.create({
  baseURL: "http://192.168.7.103:9000", // your Laravel backend
  withCredentials: true, // REQUIRED for Sanctum cookies
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

// Client-side only logic
if (typeof window !== "undefined") {
  // Attach CSRF token automatically
  axiosInstance.interceptors.request.use((config) => {
    const cookies = document.cookie;
    const match = cookies.match(/XSRF-TOKEN=([^;]*)/);

    if (match && match[1]) {
      config.headers["X-XSRF-TOKEN"] = decodeURIComponent(match[1]);
    }

    return config;
  });

  // SAFE: Do NOT globally redirect on 401
  axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      // If user is unauthorized, just reject and let page-level logic handle it
      if (error.response?.status === 401) {
        // DO NOT redirect here (this caused your infinite reload)
        // Just return the error and let your protected pages redirect properly
      }

      return Promise.reject(error);
    }
  );
}

export default axiosInstance;
