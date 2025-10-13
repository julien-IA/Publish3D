import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './LogoutButton.css';

const LogoutButton = ({ 
  variant = 'button', 
  className = '', 
  onLogout = null,
  showConfirmation = false,
  children = null 
}) => {
  const { logout, isLoading } = useAuth();
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const handleLogout = async () => {
    try {
      const result = await logout();
      
      if (result.success) {
        // Callback personnalisé si fourni
        if (onLogout) {
          onLogout(result);
        }
        
        // Redirection vers la page de connexion
        window.location.href = '/login';
      } else {
        console.error('Logout failed:', result.error);
        // Même en cas d'erreur, rediriger vers la connexion
        window.location.href = '/login';
      }
    } catch (error) {
      console.error('Logout error:', error);
      // En cas d'erreur, rediriger vers la connexion
      window.location.href = '/login';
    }
  };

  const handleClick = () => {
    if (showConfirmation) {
      setShowConfirmDialog(true);
    } else {
      handleLogout();
    }
  };

  const confirmLogout = () => {
    setShowConfirmDialog(false);
    handleLogout();
  };

  const cancelLogout = () => {
    setShowConfirmDialog(false);
  };

  if (variant === 'link') {
    return (
      <>
        <button
          className={`logout-link ${className}`}
          onClick={handleClick}
          disabled={isLoading}
        >
          {children || 'Se déconnecter'}
        </button>
        
        {showConfirmDialog && (
          <LogoutConfirmationDialog
            onConfirm={confirmLogout}
            onCancel={cancelLogout}
          />
        )}
      </>
    );
  }

  if (variant === 'icon') {
    return (
      <>
        <button
          className={`logout-icon ${className}`}
          onClick={handleClick}
          disabled={isLoading}
          title="Se déconnecter"
        >
          {children || '🚪'}
        </button>
        
        {showConfirmDialog && (
          <LogoutConfirmationDialog
            onConfirm={confirmLogout}
            onCancel={cancelLogout}
          />
        )}
      </>
    );
  }

  return (
    <>
      <button
        className={`logout-button ${className}`}
        onClick={handleClick}
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <span className="spinner"></span>
            Déconnexion...
          </>
        ) : (
          children || 'Se déconnecter'
        )}
      </button>
      
      {showConfirmDialog && (
        <LogoutConfirmationDialog
          onConfirm={confirmLogout}
          onCancel={cancelLogout}
        />
      )}
    </>
  );
};

// Composant de dialogue de confirmation
const LogoutConfirmationDialog = ({ onConfirm, onCancel }) => {
  return (
    <div className="logout-confirmation-overlay">
      <div className="logout-confirmation-dialog">
        <div className="dialog-header">
          <h3>Confirmer la déconnexion</h3>
        </div>
        
        <div className="dialog-content">
          <p>Êtes-vous sûr de vouloir vous déconnecter ?</p>
          <p className="dialog-warning">
            Vous devrez vous reconnecter pour accéder à vos données.
          </p>
        </div>
        
        <div className="dialog-actions">
          <button
            className="btn btn-secondary"
            onClick={onCancel}
          >
            Annuler
          </button>
          <button
            className="btn btn-danger"
            onClick={onConfirm}
          >
            Se déconnecter
          </button>
        </div>
      </div>
    </div>
  );
};

// Hook personnalisé pour la déconnexion
export const useLogout = () => {
  const { logout, isLoading } = useAuth();

  const performLogout = async (options = {}) => {
    const {
      showConfirmation = false,
      onSuccess = null,
      onError = null,
      redirectTo = '/login'
    } = options;

    if (showConfirmation) {
      const confirmed = window.confirm(
        'Êtes-vous sûr de vouloir vous déconnecter ?'
      );
      if (!confirmed) {
        return { success: false, cancelled: true };
      }
    }

    try {
      const result = await logout();
      
      if (result.success) {
        if (onSuccess) {
          onSuccess(result);
        }
        
        if (redirectTo) {
          window.location.href = redirectTo;
        }
        
        return { success: true, result };
      } else {
        if (onError) {
          onError(result);
        }
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error('Logout error:', error);
      if (onError) {
        onError({ error: error.message });
      }
      return { success: false, error: error.message };
    }
  };

  return {
    logout: performLogout,
    isLoading
  };
};

// Composant de déconnexion automatique
export const AutoLogout = ({ 
  inactivityTimeout = 30 * 60 * 1000, // 30 minutes
  warningTimeout = 5 * 60 * 1000, // 5 minutes avant déconnexion
  onWarning = null,
  onLogout = null
}) => {
  const { logout } = useAuth();
  const [timeLeft, setTimeLeft] = useState(null);
  const [showWarning, setShowWarning] = useState(false);

  React.useEffect(() => {
    let inactivityTimer;
    let warningTimer;
    let countdownTimer;

    const resetTimers = () => {
      clearTimeout(inactivityTimer);
      clearTimeout(warningTimer);
      clearInterval(countdownTimer);
      setShowWarning(false);
      setTimeLeft(null);

      // Timer d'inactivité
      inactivityTimer = setTimeout(() => {
        setShowWarning(true);
        if (onWarning) {
          onWarning();
        }

        // Timer d'avertissement
        warningTimer = setTimeout(async () => {
          await logout();
          if (onLogout) {
            onLogout();
          }
        }, warningTimeout);

        // Compte à rebours
        let remaining = warningTimeout;
        setTimeLeft(remaining);
        
        countdownTimer = setInterval(() => {
          remaining -= 1000;
          setTimeLeft(remaining);
          
          if (remaining <= 0) {
            clearInterval(countdownTimer);
            setTimeLeft(null);
          }
        }, 1000);

      }, inactivityTimeout - warningTimeout);
    };

    // Événements pour réinitialiser le timer
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    
    events.forEach(event => {
      document.addEventListener(event, resetTimers, true);
    });

    resetTimers();

    return () => {
      clearTimeout(inactivityTimer);
      clearTimeout(warningTimer);
      clearInterval(countdownTimer);
      events.forEach(event => {
        document.removeEventListener(event, resetTimers, true);
      });
    };
  }, [inactivityTimeout, warningTimeout, onWarning, onLogout, logout]);

  if (!showWarning) {
    return null;
  }

  const minutes = Math.floor(timeLeft / 60000);
  const seconds = Math.floor((timeLeft % 60000) / 1000);

  return (
    <div className="auto-logout-warning">
      <div className="warning-content">
        <h4>Session expirée</h4>
        <p>Vous serez déconnecté dans {minutes}:{seconds.toString().padStart(2, '0')}</p>
        <p>Bougez votre souris ou appuyez sur une touche pour rester connecté.</p>
      </div>
    </div>
  );
};

export default LogoutButton;
