import React from 'react';
import { Navigate } from 'react-router-dom';

type AdminProtectedRouteProps = {
  element: React.ReactElement;
};

const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({ element }) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('user_role');

  const isAuthenticated = !!token;
  const isAdmin = role === 'admin';

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return element;
};

export default AdminProtectedRoute;