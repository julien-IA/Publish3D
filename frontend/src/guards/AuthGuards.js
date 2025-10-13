import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

/**
 * Composant de protection des routes pour les utilisateurs authentifiés
 */
export const ProtectedRoute = ({ children, requireAuth = true }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Afficher un loader pendant la vérification de l'authentification
  if (isLoading) {
    return (
      <div className="auth-loading">
        <div className="spinner"></div>
        <p>Vérification de l'authentification...</p>
      </div>
    );
  }

  // Si l'authentification est requise mais l'utilisateur n'est pas connecté
  if (requireAuth && !isAuthenticated) {
    // Rediriger vers la page de connexion avec l'URL de retour
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Si l'authentification n'est pas requise mais l'utilisateur est connecté
  if (!requireAuth && isAuthenticated) {
    // Rediriger vers la page d'accueil
    return <Navigate to="/" replace />;
  }

  // Afficher le composant enfant
  return children;
};

/**
 * Composant de protection des routes pour les utilisateurs non authentifiés
 */
export const PublicRoute = ({ children }) => {
  return <ProtectedRoute requireAuth={false}>{children}</ProtectedRoute>;
};

/**
 * Composant de protection des routes avec vérification de rôle
 */
export const RoleProtectedRoute = ({ children, requiredRole, fallback = null }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="auth-loading">
        <div className="spinner"></div>
        <p>Vérification des permissions...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return fallback || <Navigate to="/unauthorized" replace />;
  }

  return children;
};

/**
 * Composant de protection des routes avec vérification de permission
 */
export const PermissionProtectedRoute = ({ children, requiredPermission, fallback = null }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="auth-loading">
        <div className="spinner"></div>
        <p>Vérification des permissions...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredPermission && !user?.permissions?.includes(requiredPermission)) {
    return fallback || <Navigate to="/unauthorized" replace />;
  }

  return children;
};

/**
 * Hook personnalisé pour vérifier l'authentification
 */
export const useAuthGuard = (requireAuth = true) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return { canAccess: false, isLoading: true };
  }

  if (requireAuth && !isAuthenticated) {
    return { 
      canAccess: false, 
      redirectTo: '/login',
      redirectState: { from: location }
    };
  }

  if (!requireAuth && isAuthenticated) {
    return { 
      canAccess: false, 
      redirectTo: '/',
      redirectState: null
    };
  }

  return { canAccess: true, isLoading: false };
};

/**
 * Hook personnalisé pour vérifier les rôles
 */
export const useRoleGuard = (requiredRole) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return { canAccess: false, isLoading: true };
  }

  if (!isAuthenticated) {
    return { canAccess: false, redirectTo: '/login' };
  }

  if (requiredRole && user?.role !== requiredRole) {
    return { canAccess: false, redirectTo: '/unauthorized' };
  }

  return { canAccess: true, isLoading: false };
};

/**
 * Hook personnalisé pour vérifier les permissions
 */
export const usePermissionGuard = (requiredPermission) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return { canAccess: false, isLoading: true };
  }

  if (!isAuthenticated) {
    return { canAccess: false, redirectTo: '/login' };
  }

  if (requiredPermission && !user?.permissions?.includes(requiredPermission)) {
    return { canAccess: false, redirectTo: '/unauthorized' };
  }

  return { canAccess: true, isLoading: false };
};

/**
 * Composant de redirection après connexion
 */
export const AuthRedirect = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="auth-loading">
        <div className="spinner"></div>
        <p>Redirection...</p>
      </div>
    );
  }

  // Récupérer l'URL de retour depuis l'état de navigation
  const from = location.state?.from?.pathname || '/';

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  return <Navigate to="/login" replace />;
};

/**
 * Composant de vérification de session
 */
export const SessionChecker = ({ children }) => {
  const { refreshToken, isAuthenticated } = useAuth();

  React.useEffect(() => {
    if (isAuthenticated) {
      // Vérifier la session toutes les 5 minutes
      const interval = setInterval(async () => {
        const result = await refreshToken();
        if (!result.success) {
          console.log('Session expirée, redirection vers la connexion');
        }
      }, 5 * 60 * 1000); // 5 minutes

      return () => clearInterval(interval);
    }
  }, [isAuthenticated, refreshToken]);

  return children;
};

export default {
  ProtectedRoute,
  PublicRoute,
  RoleProtectedRoute,
  PermissionProtectedRoute,
  useAuthGuard,
  useRoleGuard,
  usePermissionGuard,
  AuthRedirect,
  SessionChecker
};
