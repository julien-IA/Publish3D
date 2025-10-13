import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LogoutButton from './LogoutButton';
import './Navigation.css';

const Navigation = () => {
  const location = useLocation();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const isActive = (path) => {
    return location.pathname === path;
  };

  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  const closeUserMenu = () => {
    setShowUserMenu(false);
  };

  // Fermer le menu utilisateur quand on clique ailleurs
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (showUserMenu && !event.target.closest('.user-menu')) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showUserMenu]);

  return (
    <nav className="navigation">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          Publish3D
        </Link>
        
        <div className="nav-menu">
          <Link 
            to="/" 
            className={`nav-link ${isActive('/') ? 'active' : ''}`}
          >
            Accueil
          </Link>
          <Link 
            to="/publication" 
            className={`nav-link ${isActive('/publication') ? 'active' : ''}`}
          >
            Publication
          </Link>
          <Link 
            to="/cv" 
            className={`nav-link ${isActive('/cv') ? 'active' : ''}`}
          >
            Mon CV
          </Link>
          <Link 
            to="/social-accounts" 
            className={`nav-link ${isActive('/social-accounts') ? 'active' : ''}`}
          >
            Comptes Sociaux
          </Link>
        </div>

        <div className="nav-auth">
          {isLoading ? (
            <div className="auth-loading">
              <div className="spinner"></div>
            </div>
          ) : isAuthenticated ? (
            <div className="user-menu">
              <button 
                className="user-button"
                onClick={toggleUserMenu}
                aria-label="Menu utilisateur"
              >
                <div className="user-avatar">
                  {user?.displayName?.charAt(0)?.toUpperCase() || '👤'}
                </div>
                <span className="user-name">{user?.displayName || 'Utilisateur'}</span>
                <span className="user-arrow">▼</span>
              </button>
              
              {showUserMenu && (
                <div className="user-dropdown">
                  <div className="user-info">
                    <div className="user-avatar-large">
                      {user?.displayName?.charAt(0)?.toUpperCase() || '👤'}
                    </div>
                    <div className="user-details">
                      <div className="user-name-large">{user?.displayName || 'Utilisateur'}</div>
                      <div className="user-email">{user?.email || ''}</div>
                    </div>
                  </div>
                  
                  <div className="user-menu-divider"></div>
                  
                  <div className="user-menu-items">
                    <Link 
                      to="/profile" 
                      className="user-menu-item"
                      onClick={closeUserMenu}
                    >
                      <span className="menu-icon">👤</span>
                      Mon profil
                    </Link>
                    <Link 
                      to="/settings" 
                      className="user-menu-item"
                      onClick={closeUserMenu}
                    >
                      <span className="menu-icon">⚙️</span>
                      Paramètres
                    </Link>
                    <Link 
                      to="/help" 
                      className="user-menu-item"
                      onClick={closeUserMenu}
                    >
                      <span className="menu-icon">❓</span>
                      Aide
                    </Link>
                  </div>
                  
                  <div className="user-menu-divider"></div>
                  
                  <div className="user-menu-actions">
                    <LogoutButton 
                      variant="link" 
                      className="user-menu-item logout-item"
                      showConfirmation={true}
                    >
                      <span className="menu-icon">🚪</span>
                      Se déconnecter
                    </LogoutButton>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline">
                Se connecter
              </Link>
              <Link to="/register" className="btn btn-primary">
                S'inscrire
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
