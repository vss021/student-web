import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

const PrivateRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useSelector((store) => store.user);

  //console.log("PrivateRoute:", user, isAuthenticated);

  if (!isAuthenticated || !user || !user.role) {
    // Not logged in
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    // Logged in, but not authorized
    return <Navigate to="/" replace />;
  }

  // Authorized
  return children;
};

export default PrivateRoute;
