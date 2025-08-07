// // import React from "react";
// // import { Navigate, Outlet } from "react-router-dom";

// // const PrivateRoute = () => {
// //   const token = localStorage.getItem("access_token");
// //   return token ? <Outlet /> : <Navigate to="/" replace />;
// // };

// // export default PrivateRoute;

// import React, { useState, useEffect } from 'react';
// import { Navigate, Outlet } from 'react-router-dom';
// import { checkAuth } from './services/authService'; // Import your auth service

// const PrivateRoute = () => {
//   const [isAuthenticated, setIsAuthenticated] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const verifyAuth = async () => {
//       const authStatus = await checkAuth(); // Using your authService
//       setIsAuthenticated(authStatus);
//       setLoading(false);
//     };
    
//     verifyAuth();
//   }, []);

//   if (loading) {
//     return <div>Loading authentication status...</div>; // Or your custom loader
//   }

//   return isAuthenticated ? <Outlet /> : <Navigate to="/" replace />;
// };

// export default PrivateRoute;


import React, { useState, useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { checkAuth } from './services/authService';

const PrivateRoute = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      const authStatus = await checkAuth();
      setIsAuthenticated(authStatus);
      setLoading(false);
    };
    
    verifyAuth();
  }, []);

  if (loading) {
    return <div>Loading authentication status...</div>;
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/" replace />;
};

export default PrivateRoute;