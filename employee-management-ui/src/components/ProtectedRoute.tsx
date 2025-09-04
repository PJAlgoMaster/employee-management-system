import React from 'react';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
    isAuthenticated: boolean;
    children: React.ReactElement;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ isAuthenticated, children }) => {
    if (!isAuthenticated) {
        // Redirect them to the /login page if they are not authenticated
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;