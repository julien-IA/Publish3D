import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './AuthErrorHandler.css';

const AuthErrorHandler = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);

  // Intercepter les erreurs d'authentification
  useEffect(() => {
    const handleAuthError = (event) => {
      const { detail } = event;
      if (detail?.type === 'auth_error') {
        setError(detail.error);
      }
    };

    window.addEventListener('auth_error', handleAuthError);
    return () => window.removeEventListener('auth_error', handleAuthError);
  }, []);

  // Gérer les erreurs de session
  useEffect(() => {
    const handleSessionError = (event) => {
      const { detail } = event;
      if (detail?.type === 'session_error') {
        setError({
          type: 'session_error',
          message: 'Votre session a expiré',
          details: detail.error
        });
      }
    };

    window.addEventListener('session_error', handleSessionError);
    return () => window.removeEventListener('session_error', handleSessionError);
  }, []);

  const handleRetry = async () => {
    setIsRetrying(true);
    setRetryCount(prev => prev + 1);
    
    try {
      // Attendre un peu avant de réessayer
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Réinitialiser l'erreur
      setError(null);
    } catch (error) {
      console.error('Retry error:', error);
    } finally {
      setIsRetrying(false);
    }
  };

  const handleDismiss = () => {
    setError(null);
    setRetryCount(0);
  };

  const handleLogout = () => {
    window.location.href = '/login';
  };

  if (isLoading) {
    return (
      <div className="auth-loading">
        <div className="spinner"></div>
        <p>Chargement...</p>
      </div>
    );
  }

  return (
    <>
      {children}
      
      {error && (
        <AuthErrorModal
          error={error}
          retryCount={retryCount}
          isRetrying={isRetrying}
          onRetry={handleRetry}
          onDismiss={handleDismiss}
          onLogout={handleLogout}
        />
      )}
    </>
  );
};

// Composant de modal d'erreur
const AuthErrorModal = ({ 
  error, 
  retryCount, 
  isRetrying, 
  onRetry, 
  onDismiss, 
  onLogout 
}) => {
  const getErrorIcon = (type) => {
    switch (type) {
      case 'session_error':
        return '⏰';
      case 'network_error':
        return '🌐';
      case 'auth_error':
        return '🔒';
      case 'permission_error':
        return '🚫';
      default:
        return '⚠️';
    }
  };

  const getErrorTitle = (type) => {
    switch (type) {
      case 'session_error':
        return 'Session expirée';
      case 'network_error':
        return 'Erreur de connexion';
      case 'auth_error':
        return 'Erreur d\'authentification';
      case 'permission_error':
        return 'Accès refusé';
      default:
        return 'Erreur';
    }
  };

  const getErrorDescription = (type) => {
    switch (type) {
      case 'session_error':
        return 'Votre session a expiré. Veuillez vous reconnecter pour continuer.';
      case 'network_error':
        return 'Impossible de se connecter au serveur. Vérifiez votre connexion internet.';
      case 'auth_error':
        return 'Une erreur d\'authentification s\'est produite. Veuillez réessayer.';
      case 'permission_error':
        return 'Vous n\'avez pas les permissions nécessaires pour effectuer cette action.';
      default:
        return 'Une erreur inattendue s\'est produite.';
    }
  };

  const canRetry = error.type !== 'permission_error' && retryCount < 3;
  const shouldLogout = error.type === 'session_error' || error.type === 'auth_error';

  return (
    <div className="auth-error-overlay">
      <div className="auth-error-modal">
        <div className="error-header">
          <div className="error-icon">
            {getErrorIcon(error.type)}
          </div>
          <h3 className="error-title">
            {getErrorTitle(error.type)}
          </h3>
        </div>
        
        <div className="error-content">
          <p className="error-description">
            {getErrorDescription(error.type)}
          </p>
          
          {error.message && (
            <div className="error-details">
              <strong>Détails :</strong>
              <p>{error.message}</p>
            </div>
          )}
          
          {retryCount > 0 && (
            <div className="retry-info">
              <p>Tentatives : {retryCount}/3</p>
            </div>
          )}
        </div>
        
        <div className="error-actions">
          {canRetry && (
            <button
              className="btn btn-secondary"
              onClick={onRetry}
              disabled={isRetrying}
            >
              {isRetrying ? (
                <>
                  <span className="spinner"></span>
                  Nouvelle tentative...
                </>
              ) : (
                'Réessayer'
              )}
            </button>
          )}
          
          {shouldLogout && (
            <button
              className="btn btn-primary"
              onClick={onLogout}
            >
              Se reconnecter
            </button>
          )}
          
          <button
            className="btn btn-outline"
            onClick={onDismiss}
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

// Hook personnalisé pour gérer les erreurs d'authentification
export const useAuthError = () => {
  const dispatchAuthError = (error) => {
    const event = new CustomEvent('auth_error', {
      detail: {
        type: 'auth_error',
        error: error
      }
    });
    window.dispatchEvent(event);
  };

  const dispatchSessionError = (error) => {
    const event = new CustomEvent('session_error', {
      detail: {
        type: 'session_error',
        error: error
      }
    });
    window.dispatchEvent(event);
  };

  const dispatchNetworkError = (error) => {
    const event = new CustomEvent('network_error', {
      detail: {
        type: 'network_error',
        error: error
      }
    });
    window.dispatchEvent(event);
  };

  const dispatchPermissionError = (error) => {
    const event = new CustomEvent('permission_error', {
      detail: {
        type: 'permission_error',
        error: error
      }
    });
    window.dispatchEvent(event);
  };

  return {
    dispatchAuthError,
    dispatchSessionError,
    dispatchNetworkError,
    dispatchPermissionError
  };
};

// Composant de gestion d'erreurs pour les requêtes API
export const ApiErrorHandler = ({ children, onError = null }) => {
  const { dispatchAuthError, dispatchSessionError, dispatchNetworkError } = useAuthError();

  useEffect(() => {
    const handleApiError = (event) => {
      const { detail } = event;
      const { status, error } = detail;

      if (onError) {
        onError(detail);
      }

      switch (status) {
        case 401:
          dispatchAuthError({
            message: 'Non authentifié',
            details: error
          });
          break;
        case 403:
          dispatchSessionError({
            message: 'Session expirée',
            details: error
          });
          break;
        case 0:
        case 500:
        case 502:
        case 503:
        case 504:
          dispatchNetworkError({
            message: 'Erreur de serveur',
            details: error
          });
          break;
        default:
          console.error('API Error:', detail);
      }
    };

    window.addEventListener('api_error', handleApiError);
    return () => window.removeEventListener('api_error', handleApiError);
  }, [dispatchAuthError, dispatchSessionError, dispatchNetworkError, onError]);

  return children;
};

// Utilitaire pour intercepter les erreurs de fetch
export const createApiClient = (baseURL) => {
  const client = {
    async request(endpoint, options = {}) {
      try {
        const response = await fetch(`${baseURL}${endpoint}`, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            ...options.headers
          }
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          
          const event = new CustomEvent('api_error', {
            detail: {
              status: response.status,
              error: errorData,
              endpoint,
              options
            }
          });
          window.dispatchEvent(event);
          
          throw new Error(errorData.message || `HTTP ${response.status}`);
        }

        return await response.json();
      } catch (error) {
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
          const event = new CustomEvent('api_error', {
            detail: {
              status: 0,
              error: { message: 'Erreur de connexion' },
              endpoint,
              options
            }
          });
          window.dispatchEvent(event);
        }
        throw error;
      }
    }
  };

  return client;
};

export default AuthErrorHandler;
