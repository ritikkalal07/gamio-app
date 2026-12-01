const localApiOrigin = "http://localhost:5000";
const productionApiOrigin = "https://gamio-backend-js6q.onrender.com";

export const API_ORIGIN = (
  process.env.REACT_APP_API_URL
  || (process.env.NODE_ENV === "production" ? productionApiOrigin : localApiOrigin)
).replace(/\/$/, "");
