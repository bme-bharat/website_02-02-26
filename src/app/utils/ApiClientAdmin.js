import axios from "axios";

const apiClientAdmin = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL_ADMIN,
  headers: {
    "x-api-key": process.env.NEXT_PUBLIC_BACKEND_API_KEY,
    "Content-Type": "application/json",
  },
});

export default apiClientAdmin;
