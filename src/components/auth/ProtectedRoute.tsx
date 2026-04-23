import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  // Vérifier si l'utilisateur est authentifié
  const isAuthenticated =
    localStorage.getItem('auth_token') ||
    sessionStorage.getItem('auth_token');

  if (!isAuthenticated) {
    // Rediriger vers la page de login si non authentifié
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};
