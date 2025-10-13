import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/AuthService';

// Créer le contexte d'authentification
const AuthContext = createContext();

// Hook personnalisé pour utiliser le contexte d'authentification
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Provider d'authentification
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialiser l'état d'authentification au chargement
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      setIsLoading(true);
      
      // Vérifier si un token existe
      const storedToken = authService.getToken();
      const storedUser = authService.getCurrentUser();
      
      if (storedToken && storedUser) {
        // Vérifier la validité du token
        const result = await authService.verifyToken();
        
        if (result.success) {
          setUser(result.user);
          setToken(storedToken);
          setIsAuthenticated(true);
        } else {
          // Token invalide, nettoyer les données
          authService.clearAuthData();
          setUser(null);
          setToken(null);
          setIsAuthenticated(false);
        }
      } else {
        // Aucune donnée d'authentification
        setUser(null);
        setToken(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      // En cas d'erreur, nettoyer les données
      authService.clearAuthData();
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction de connexion
  const login = async (email, password) => {
    try {
      setIsLoading(true);
      const result = await authService.login(email, password);
      
      if (result.success) {
        setUser(result.user);
        setToken(result.token);
        setIsAuthenticated(true);
        return { success: true, message: result.message };
      } else {
        return { success: false, error: result.error, message: result.message };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Erreur de connexion', message: 'Une erreur inattendue s\'est produite' };
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction d'inscription
  const register = async (userData) => {
    try {
      setIsLoading(true);
      const result = await authService.register(userData);
      
      if (result.success) {
        setUser(result.user);
        setToken(result.token);
        setIsAuthenticated(true);
        return { success: true, message: result.message };
      } else {
        return { success: false, error: result.error, message: result.message };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: 'Erreur d\'inscription', message: 'Une erreur inattendue s\'est produite' };
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction de déconnexion
  const logout = async () => {
    try {
      setIsLoading(true);
      await authService.logout();
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
      return { success: true, message: 'Déconnexion réussie' };
    } catch (error) {
      console.error('Logout error:', error);
      // Même en cas d'erreur, nettoyer l'état local
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
      return { success: true, message: 'Déconnexion réussie' };
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction de mise à jour du profil
  const updateProfile = async (profileData) => {
    try {
      setIsLoading(true);
      const result = await authService.updateProfile(profileData);
      
      if (result.success) {
        setUser(result.user);
        return { success: true, message: result.message };
      } else {
        return { success: false, error: result.error, message: result.message };
      }
    } catch (error) {
      console.error('Update profile error:', error);
      return { success: false, error: 'Erreur de mise à jour', message: 'Une erreur inattendue s\'est produite' };
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction de changement de mot de passe
  const changePassword = async (currentPassword, newPassword) => {
    try {
      setIsLoading(true);
      const result = await authService.changePassword(currentPassword, newPassword);
      return result;
    } catch (error) {
      console.error('Change password error:', error);
      return { success: false, error: 'Erreur de changement', message: 'Une erreur inattendue s\'est produite' };
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction de suppression de compte
  const deleteAccount = async (password) => {
    try {
      setIsLoading(true);
      const result = await authService.deleteAccount(password);
      
      if (result.success) {
        setUser(null);
        setToken(null);
        setIsAuthenticated(false);
      }
      
      return result;
    } catch (error) {
      console.error('Delete account error:', error);
      return { success: false, error: 'Erreur de suppression', message: 'Une erreur inattendue s\'est produite' };
    } finally {
      setIsLoading(false);
    }
  };

  // Fonction de rafraîchissement du token
  const refreshToken = async () => {
    try {
      const result = await authService.refreshToken();
      
      if (result.success) {
        setToken(result.token);
        setUser(result.user);
        return { success: true };
      } else {
        // Token invalide, déconnecter
        setUser(null);
        setToken(null);
        setIsAuthenticated(false);
        return { success: false };
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
      return { success: false };
    }
  };

  // Fonction de vérification de disponibilité d'email
  const checkEmailAvailability = async (email) => {
    try {
      const result = await authService.checkEmailAvailability(email);
      return result;
    } catch (error) {
      console.error('Check email availability error:', error);
      return { success: false, available: false, message: 'Impossible de vérifier l\'email' };
    }
  };

  // Fonction de réinitialisation de mot de passe
  const forgotPassword = async (email) => {
    try {
      const result = await authService.forgotPassword(email);
      return result;
    } catch (error) {
      console.error('Forgot password error:', error);
      return { success: false, error: 'Erreur de demande', message: 'Une erreur inattendue s\'est produite' };
    }
  };

  // Fonction de réinitialisation de mot de passe avec token
  const resetPassword = async (token, newPassword) => {
    try {
      const result = await authService.resetPassword(token, newPassword);
      return result;
    } catch (error) {
      console.error('Reset password error:', error);
      return { success: false, error: 'Erreur de réinitialisation', message: 'Une erreur inattendue s\'est produite' };
    }
  };

  // Valeur du contexte
  const value = {
    // État
    user,
    token,
    isLoading,
    isAuthenticated,
    
    // Fonctions
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    deleteAccount,
    refreshToken,
    checkEmailAvailability,
    forgotPassword,
    resetPassword,
    
    // Utilitaires
    getCurrentUser: () => user,
    getToken: () => token,
    hasRole: (role) => user?.role === role,
    hasPermission: (permission) => user?.permissions?.includes(permission),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
