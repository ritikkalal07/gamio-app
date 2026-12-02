import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

function ProtectedRoute() {
  const token = localStorage.getItem("token");
  const userType = localStorage.getItem("user_type");
  const location = useLocation();

  if (token && userType === "admin") {
    return <Outlet />;
  }

  return <Navigate to="/login" replace state={{ from: location }} />;
}

export default ProtectedRoute;