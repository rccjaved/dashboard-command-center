// dashboard/src/views/Home.jsx

import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

const Home = () => {
  const { role, loader } = useSelector((state) => state.auth);

  // Optional: show nothing or a spinner while checking auth
  if (loader) {
    return null;
  }

  if (role === "seller") {
    return <Navigate to="/seller/dashboard" replace />;
  }
  if (role === "admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <Navigate to="/admin/login" replace />;
};

export default Home;
