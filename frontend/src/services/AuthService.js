class AuthService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
    this.token = localStorage.getItem('authToken');
    this.user = this.getStoredUser();
  }

  /**
   * Obtenir l'utilisateur stocké dans localStorage
   */
  getStoredUser() {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Error parsing stored user:', error);
      return null;
    }
  }

  /**
   * Vérifier si l'utilisateur est connecté
   */
  isAuthenticated() {
    return !!this.token && !!this.user;
  }

  /**
   * Obtenir le token d'authentification
   */
  getToken() {
    return this.token;
  }

  /**
   * Obtenir les informations de l'utilisateur
   */
  getCurrentUser() {
    return this.user;
  }

  /**
   * Définir le token et l'utilisateur
   */
  setAuthData(token, user) {
    this.token = token;
    this.user = user;
    localStorage.setItem('authToken', token);
    localStorage.setItem('user', JSON.stringify(user));
  }

  /**
   * Effacer les données d'authentification
   */
  clearAuthData() {
    this.token = null;
    this.user = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  }

  /**
   * Créer un compte utilisateur
   */
  async register(userData) {
    try {
      const response = await fetch(`${this.baseURL}/api/registration/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const data = await response.json();

      if (data.success) {
        this.setAuthData(data.token, data.user);
        return {
          success: true,
          user: data.user,
          token: data.token,
          message: data.message
        };
      } else {
        return {
          success: false,
          error: data.error || data.message,
          message: data.message
        };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: 'Erreur de connexion',
        message: 'Impossible de créer le compte. Vérifiez votre connexion.'
      };
    }
  }

  /**
   * Se connecter
   */
  async login(email, password) {
    try {
      const response = await fetch(`${this.baseURL}/api/registration/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        this.setAuthData(data.token, data.user);
        return {
          success: true,
          user: data.user,
          token: data.token,
          message: data.message
        };
      } else {
        return {
          success: false,
          error: data.error || data.message,
          message: data.message
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: 'Erreur de connexion',
        message: 'Impossible de se connecter. Vérifiez votre connexion.'
      };
    }
  }

  /**
   * Se déconnecter
   */
  async logout() {
    try {
      if (this.token) {
        await fetch(`${this.baseURL}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.token}`,
            'Content-Type': 'application/json',
          },
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearAuthData();
    }
  }

  /**
   * Vérifier la validité du token
   */
  async verifyToken() {
    if (!this.token) {
      return { success: false, error: 'Aucun token disponible' };
    }

    try {
      const response = await fetch(`${this.baseURL}/api/registration/verify-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: this.token }),
      });

      const data = await response.json();

      if (data.success) {
        this.user = data.user;
        localStorage.setItem('user', JSON.stringify(data.user));
        return {
          success: true,
          user: data.user,
          message: data.message
        };
      } else {
        this.clearAuthData();
        return {
          success: false,
          error: data.error || data.message,
          message: data.message
        };
      }
    } catch (error) {
      console.error('Token verification error:', error);
      this.clearAuthData();
      return {
        success: false,
        error: 'Erreur de vérification',
        message: 'Impossible de vérifier la session.'
      };
    }
  }

  /**
   * Rafraîchir le token
   */
  async refreshToken() {
    if (!this.token) {
      return { success: false, error: 'Aucun token disponible' };
    }

    try {
      const response = await fetch(`${this.baseURL}/api/auth/refresh`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        this.setAuthData(data.token, data.user);
        return {
          success: true,
          token: data.token,
          user: data.user,
          message: data.message
        };
      } else {
        this.clearAuthData();
        return {
          success: false,
          error: data.error || data.message,
          message: data.message
        };
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      this.clearAuthData();
      return {
        success: false,
        error: 'Erreur de rafraîchissement',
        message: 'Impossible de rafraîchir la session.'
      };
    }
  }

  /**
   * Obtenir les informations de l'utilisateur connecté
   */
  async getCurrentUserInfo() {
    if (!this.token) {
      return { success: false, error: 'Non authentifié' };
    }

    try {
      const response = await fetch(`${this.baseURL}/api/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        this.user = data.user;
        localStorage.setItem('user', JSON.stringify(data.user));
        return {
          success: true,
          user: data.user,
          message: data.message
        };
      } else {
        return {
          success: false,
          error: data.error || data.message,
          message: data.message
        };
      }
    } catch (error) {
      console.error('Get user info error:', error);
      return {
        success: false,
        error: 'Erreur de récupération',
        message: 'Impossible de récupérer les informations utilisateur.'
      };
    }
  }

  /**
   * Mettre à jour le profil utilisateur
   */
  async updateProfile(profileData) {
    if (!this.token) {
      return { success: false, error: 'Non authentifié' };
    }

    try {
      const response = await fetch(`${this.baseURL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      });

      const data = await response.json();

      if (data.success) {
        this.user = data.user;
        localStorage.setItem('user', JSON.stringify(data.user));
        return {
          success: true,
          user: data.user,
          message: data.message
        };
      } else {
        return {
          success: false,
          error: data.error || data.message,
          message: data.message
        };
      }
    } catch (error) {
      console.error('Update profile error:', error);
      return {
        success: false,
        error: 'Erreur de mise à jour',
        message: 'Impossible de mettre à jour le profil.'
      };
    }
  }

  /**
   * Changer le mot de passe
   */
  async changePassword(currentPassword, newPassword) {
    if (!this.token) {
      return { success: false, error: 'Non authentifié' };
    }

    try {
      const response = await fetch(`${this.baseURL}/api/auth/password`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await response.json();

      return {
        success: data.success,
        error: data.error,
        message: data.message
      };
    } catch (error) {
      console.error('Change password error:', error);
      return {
        success: false,
        error: 'Erreur de changement',
        message: 'Impossible de changer le mot de passe.'
      };
    }
  }

  /**
   * Supprimer le compte
   */
  async deleteAccount(password) {
    if (!this.token) {
      return { success: false, error: 'Non authentifié' };
    }

    try {
      const response = await fetch(`${this.baseURL}/api/auth/account`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (data.success) {
        this.clearAuthData();
      }

      return {
        success: data.success,
        error: data.error,
        message: data.message
      };
    } catch (error) {
      console.error('Delete account error:', error);
      return {
        success: false,
        error: 'Erreur de suppression',
        message: 'Impossible de supprimer le compte.'
      };
    }
  }

  /**
   * Demander une réinitialisation de mot de passe
   */
  async forgotPassword(email) {
    try {
      const response = await fetch(`${this.baseURL}/api/registration/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      return {
        success: data.success,
        error: data.error,
        message: data.message,
        resetToken: data.resetToken // Pour le MVP seulement
      };
    } catch (error) {
      console.error('Forgot password error:', error);
      return {
        success: false,
        error: 'Erreur de demande',
        message: 'Impossible de demander la réinitialisation.'
      };
    }
  }

  /**
   * Réinitialiser le mot de passe
   */
  async resetPassword(token, newPassword) {
    try {
      const response = await fetch(`${this.baseURL}/api/registration/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await response.json();

      return {
        success: data.success,
        error: data.error,
        message: data.message
      };
    } catch (error) {
      console.error('Reset password error:', error);
      return {
        success: false,
        error: 'Erreur de réinitialisation',
        message: 'Impossible de réinitialiser le mot de passe.'
      };
    }
  }

  /**
   * Vérifier si un email est disponible
   */
  async checkEmailAvailability(email) {
    try {
      const response = await fetch(`${this.baseURL}/api/registration/check-email/${encodeURIComponent(email)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      return {
        success: data.success,
        available: data.available,
        message: data.message
      };
    } catch (error) {
      console.error('Check email error:', error);
      return {
        success: false,
        available: false,
        message: 'Impossible de vérifier la disponibilité de l\'email.'
      };
    }
  }
}

// Créer une instance singleton
const authService = new AuthService();

export default authService;
