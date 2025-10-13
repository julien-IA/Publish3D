class SessionManager {
  constructor() {
    this.storageKey = 'publish3d_session';
    this.tokenKey = 'authToken';
    this.userKey = 'user';
    this.refreshInterval = 5 * 60 * 1000; // 5 minutes
    this.maxSessionDuration = 24 * 60 * 60 * 1000; // 24 heures
    this.refreshTimer = null;
  }

  /**
   * Initialiser la session
   */
  initialize() {
    this.loadSession();
    this.startSessionRefresh();
  }

  /**
   * Charger la session depuis le stockage local
   */
  loadSession() {
    try {
      const sessionData = localStorage.getItem(this.storageKey);
      if (sessionData) {
        const session = JSON.parse(sessionData);
        
        // Vérifier si la session n'est pas expirée
        if (this.isSessionValid(session)) {
          return session;
        } else {
          this.clearSession();
        }
      }
    } catch (error) {
      console.error('Error loading session:', error);
      this.clearSession();
    }
    return null;
  }

  /**
   * Sauvegarder la session
   */
  saveSession(sessionData) {
    try {
      const session = {
        ...sessionData,
        timestamp: Date.now(),
        expiresAt: Date.now() + this.maxSessionDuration
      };
      
      localStorage.setItem(this.storageKey, JSON.stringify(session));
      localStorage.setItem(this.tokenKey, sessionData.token);
      localStorage.setItem(this.userKey, JSON.stringify(sessionData.user));
      
      return session;
    } catch (error) {
      console.error('Error saving session:', error);
      return null;
    }
  }

  /**
   * Vérifier si la session est valide
   */
  isSessionValid(session) {
    if (!session || !session.timestamp || !session.expiresAt) {
      return false;
    }
    
    const now = Date.now();
    return now < session.expiresAt;
  }

  /**
   * Obtenir la session actuelle
   */
  getCurrentSession() {
    return this.loadSession();
  }

  /**
   * Obtenir le token d'authentification
   */
  getToken() {
    const session = this.getCurrentSession();
    return session?.token || localStorage.getItem(this.tokenKey);
  }

  /**
   * Obtenir les informations utilisateur
   */
  getUser() {
    try {
      const userStr = localStorage.getItem(this.userKey);
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  }

  /**
   * Mettre à jour la session
   */
  updateSession(updates) {
    const currentSession = this.getCurrentSession();
    if (currentSession) {
      const updatedSession = {
        ...currentSession,
        ...updates,
        timestamp: Date.now()
      };
      this.saveSession(updatedSession);
      return updatedSession;
    }
    return null;
  }

  /**
   * Rafraîchir la session
   */
  async refreshSession() {
    try {
      const token = this.getToken();
      if (!token) {
        return { success: false, error: 'No token available' };
      }

      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        this.saveSession({
          token: data.token,
          user: data.user
        });
        return { success: true, token: data.token, user: data.user };
      } else {
        this.clearSession();
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('Session refresh error:', error);
      this.clearSession();
      return { success: false, error: 'Network error' };
    }
  }

  /**
   * Démarrer le rafraîchissement automatique de la session
   */
  startSessionRefresh() {
    this.stopSessionRefresh();
    
    this.refreshTimer = setInterval(async () => {
      const session = this.getCurrentSession();
      if (session && this.isSessionValid(session)) {
        await this.refreshSession();
      } else {
        this.clearSession();
      }
    }, this.refreshInterval);
  }

  /**
   * Arrêter le rafraîchissement automatique de la session
   */
  stopSessionRefresh() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  /**
   * Effacer la session
   */
  clearSession() {
    localStorage.removeItem(this.storageKey);
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.stopSessionRefresh();
  }

  /**
   * Vérifier si l'utilisateur est connecté
   */
  isLoggedIn() {
    const session = this.getCurrentSession();
    return session && this.isSessionValid(session);
  }

  /**
   * Obtenir le temps restant avant expiration
   */
  getTimeUntilExpiration() {
    const session = this.getCurrentSession();
    if (session && session.expiresAt) {
      return Math.max(0, session.expiresAt - Date.now());
    }
    return 0;
  }

  /**
   * Obtenir les statistiques de session
   */
  getSessionStats() {
    const session = this.getCurrentSession();
    if (!session) {
      return null;
    }

    const now = Date.now();
    const timeUntilExpiration = this.getTimeUntilExpiration();
    const sessionDuration = now - session.timestamp;

    return {
      isActive: this.isSessionValid(session),
      timeUntilExpiration,
      sessionDuration,
      createdAt: new Date(session.timestamp),
      expiresAt: new Date(session.expiresAt),
      user: session.user
    };
  }

  /**
   * Écouter les changements de session
   */
  onSessionChange(callback) {
    const originalSetItem = localStorage.setItem;
    const originalRemoveItem = localStorage.removeItem;

    localStorage.setItem = function(key, value) {
      originalSetItem.apply(this, arguments);
      if (key === 'publish3d_session' || key === 'authToken' || key === 'user') {
        callback('set', key, value);
      }
    };

    localStorage.removeItem = function(key) {
      originalRemoveItem.apply(this, arguments);
      if (key === 'publish3d_session' || key === 'authToken' || key === 'user') {
        callback('remove', key);
      }
    };
  }

  /**
   * Sauvegarder les préférences utilisateur
   */
  saveUserPreferences(preferences) {
    const user = this.getUser();
    if (user) {
      const updatedUser = {
        ...user,
        preferences: {
          ...user.preferences,
          ...preferences
        }
      };
      this.updateSession({ user: updatedUser });
    }
  }

  /**
   * Obtenir les préférences utilisateur
   */
  getUserPreferences() {
    const user = this.getUser();
    return user?.preferences || {};
  }

  /**
   * Sauvegarder l'état de l'application
   */
  saveAppState(state) {
    try {
      localStorage.setItem('app_state', JSON.stringify({
        ...state,
        timestamp: Date.now()
      }));
    } catch (error) {
      console.error('Error saving app state:', error);
    }
  }

  /**
   * Charger l'état de l'application
   */
  loadAppState() {
    try {
      const stateStr = localStorage.getItem('app_state');
      if (stateStr) {
        const state = JSON.parse(stateStr);
        // Vérifier si l'état n'est pas trop ancien (24h max)
        if (Date.now() - state.timestamp < 24 * 60 * 60 * 1000) {
          return state;
        }
      }
    } catch (error) {
      console.error('Error loading app state:', error);
    }
    return null;
  }

  /**
   * Effacer l'état de l'application
   */
  clearAppState() {
    localStorage.removeItem('app_state');
  }

  /**
   * Nettoyer le stockage local
   */
  cleanup() {
    // Effacer les anciennes données
    const keysToCheck = ['publish3d_session', 'authToken', 'user', 'app_state'];
    
    keysToCheck.forEach(key => {
      try {
        const data = localStorage.getItem(key);
        if (data) {
          const parsed = JSON.parse(data);
          if (parsed.timestamp && Date.now() - parsed.timestamp > 7 * 24 * 60 * 60 * 1000) {
            localStorage.removeItem(key);
          }
        }
      } catch (error) {
        // Si les données sont corrompues, les supprimer
        localStorage.removeItem(key);
      }
    });
  }
}

// Créer une instance singleton
const sessionManager = new SessionManager();

export default sessionManager;
