// import axios from 'axios';
// export const checkAuth = async () => {
//   try {
//     const token = localStorage.getItem('access_token');

//     const response = await axios.get(
//       'http://localhost:8000/api/v1/admin/auth/check',
//       {
//         headers: {
//           Authorization: `Bearer ${token}`
//         }
//       }
//     );

//     console.log("user authenticated data", response.data.authenticated);
//     return response.data.authenticated;
//   } catch (error) {
//     console.error("Auth check failed:", error.response?.data || error.message);
//     return false;
//   }
// };

// import axios from 'axios';

// axios.defaults.withCredentials = true; // Ensure cookies are sent with requests
// const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// export const checkAuth = async () => {
//   try {
//     const response = await axios.get(`${API_URL}/api/v1/admin/auth/check`);
//     console.log('user authenticated data', response.data.authenticated);
//     return response.data.authenticated;
//   } catch (error) {
//     console.error('Auth check failed:', error.response?.data || error.message);
//     return false;
//   }
// };

// import axios from 'axios';

// axios.defaults.withCredentials = true; // Ensure the access_token cookie is sent

// export const checkAuth = async () => {
//   try {
//     const response = await axios.get(
//       'http://localhost:8000/api/v1/admin/auth/check'
//     );

//     console.log("user authenticated data", response.data.authenticated);
//     return response.data.authenticated;
//   } catch (error) {
//     console.error("Auth check failed:", error.response?.data || error.message);
//     return false;
//   }
// };

import axios from 'axios';

axios.defaults.withCredentials = true; // Ensure cookies are sent

const API_URL = import.meta.env.VITE_API_URL; // Example: http://18.60.181.134/cosysta-backend

export const checkAuth = async () => {
  try {
    const response = await axios.get(
      `${API_URL}/api/v1/admin/auth/check`
    );

    console.log("user authenticated data", response.data.authenticated);
    return response.data.authenticated;
  } catch (error) {
    console.error("Auth check failed:", error.response?.data || error.message);
    return false;
  }
};
