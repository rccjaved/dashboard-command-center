import React, { Suspense } from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const ProtectRoute = ({ route, children }) => {
  const { role } = useSelector((state) => state.auth);

  // 1. Redirect unauthenticated users to login
  if (!role) {
    return <Navigate to="/admin/login" replace />;
  }

  // 2. If a specific role is required and doesn't match, block access
  if (route.role && route.role !== role) {
    return <Navigate to="/unauthorized" replace />;
  }

  // 3. Otherwise, render the protected component
  return <Suspense fallback={null}>{children}</Suspense>;
};

export default ProtectRoute;
