const bcrypt = require('bcrypt');

class PasswordUtils {
  /**
   * Hacher un mot de passe
   * @param {string} password - Mot de passe en clair
   * @param {number} saltRounds - Nombre de rounds de salage (défaut: 12)
   * @returns {Promise<string>} - Mot de passe haché
   */
  static async hashPassword(password, saltRounds = 12) {
    try {
      if (!password) {
        throw new Error('Mot de passe requis');
      }
      
      const hashedPassword = await bcrypt.hash(password, saltRounds);
      return hashedPassword;
    } catch (error) {
      throw new Error(`Erreur lors du hachage du mot de passe: ${error.message}`);
    }
  }

  /**
   * Vérifier un mot de passe
   * @param {string} password - Mot de passe en clair
   * @param {string} hashedPassword - Mot de passe haché
   * @returns {Promise<boolean>} - True si le mot de passe correspond
   */
  static async verifyPassword(password, hashedPassword) {
    try {
      if (!password || !hashedPassword) {
        return false;
      }
      
      const isValid = await bcrypt.compare(password, hashedPassword);
      return isValid;
    } catch (error) {
      console.error('Erreur lors de la vérification du mot de passe:', error);
      return false;
    }
  }

  /**
   * Valider la force d'un mot de passe
   * @param {string} password - Mot de passe à valider
   * @returns {Object} - Résultat de la validation
   */
  static validatePasswordStrength(password) {
    const result = {
      isValid: true,
      score: 0,
      errors: [],
      suggestions: []
    };

    if (!password) {
      result.isValid = false;
      result.errors.push('Mot de passe requis');
      return result;
    }

    // Longueur minimale
    if (password.length < 8) {
      result.isValid = false;
      result.errors.push('Le mot de passe doit contenir au moins 8 caractères');
    } else {
      result.score += 1;
    }

    // Longueur recommandée
    if (password.length >= 12) {
      result.score += 1;
    }

    // Contient des majuscules
    if (/[A-Z]/.test(password)) {
      result.score += 1;
    } else {
      result.suggestions.push('Ajoutez des lettres majuscules');
    }

    // Contient des minuscules
    if (/[a-z]/.test(password)) {
      result.score += 1;
    } else {
      result.suggestions.push('Ajoutez des lettres minuscules');
    }

    // Contient des chiffres
    if (/\d/.test(password)) {
      result.score += 1;
    } else {
      result.suggestions.push('Ajoutez des chiffres');
    }

    // Contient des caractères spéciaux
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      result.score += 1;
    } else {
      result.suggestions.push('Ajoutez des caractères spéciaux (!@#$%^&*)');
    }

    // Éviter les mots de passe courants
    const commonPasswords = [
      'password', '123456', '123456789', 'qwerty', 'abc123',
      'password123', 'admin', 'letmein', 'welcome', 'monkey'
    ];
    
    if (commonPasswords.includes(password.toLowerCase())) {
      result.isValid = false;
      result.errors.push('Ce mot de passe est trop courant');
    }

    // Éviter les séquences
    if (/(.)\1{2,}/.test(password)) {
      result.score -= 1;
      result.suggestions.push('Évitez les répétitions de caractères');
    }

    // Score minimum pour validation
    if (result.score < 3) {
      result.isValid = false;
      result.errors.push('Le mot de passe n\'est pas assez fort');
    }

    return result;
  }

  /**
   * Générer un mot de passe sécurisé
   * @param {number} length - Longueur du mot de passe (défaut: 12)
   * @param {Object} options - Options de génération
   * @returns {string} - Mot de passe généré
   */
  static generateSecurePassword(length = 12, options = {}) {
    const {
      includeUppercase = true,
      includeLowercase = true,
      includeNumbers = true,
      includeSymbols = true,
      excludeSimilar = true
    } = options;

    let charset = '';
    
    if (includeLowercase) {
      charset += 'abcdefghijklmnopqrstuvwxyz';
    }
    
    if (includeUppercase) {
      charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    }
    
    if (includeNumbers) {
      charset += '0123456789';
    }
    
    if (includeSymbols) {
      charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';
    }

    // Exclure les caractères similaires si demandé
    if (excludeSimilar) {
      charset = charset.replace(/[0O1lI]/g, '');
    }

    if (charset.length === 0) {
      throw new Error('Aucun type de caractère sélectionné');
    }

    let password = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      password += charset[randomIndex];
    }

    return password;
  }

  /**
   * Vérifier si un mot de passe a été compromis (simulation)
   * @param {string} password - Mot de passe à vérifier
   * @returns {Promise<boolean>} - True si compromis
   */
  static async isPasswordCompromised(password) {
    // Simulation - en production, utiliser l'API HaveIBeenPwned
    const compromisedPasswords = [
      'password', '123456', '123456789', 'qwerty', 'abc123',
      'password123', 'admin', 'letmein', 'welcome', 'monkey'
    ];
    
    return compromisedPasswords.includes(password.toLowerCase());
  }

  /**
   * Calculer l'entropie d'un mot de passe
   * @param {string} password - Mot de passe à analyser
   * @returns {number} - Entropie en bits
   */
  static calculateEntropy(password) {
    if (!password) return 0;

    // Compter les types de caractères
    let charsetSize = 0;
    
    if (/[a-z]/.test(password)) charsetSize += 26;
    if (/[A-Z]/.test(password)) charsetSize += 26;
    if (/\d/.test(password)) charsetSize += 10;
    if (/[^a-zA-Z0-9]/.test(password)) charsetSize += 32;

    // Calculer l'entropie
    const entropy = Math.log2(Math.pow(charsetSize, password.length));
    return Math.round(entropy * 100) / 100;
  }

  /**
   * Obtenir une évaluation textuelle de la force du mot de passe
   * @param {string} password - Mot de passe à évaluer
   * @returns {string} - Évaluation textuelle
   */
  static getPasswordStrengthText(password) {
    const validation = this.validatePasswordStrength(password);
    const entropy = this.calculateEntropy(password);

    if (!validation.isValid) {
      return 'Très faible';
    }

    if (entropy < 30) {
      return 'Faible';
    } else if (entropy < 50) {
      return 'Moyen';
    } else if (entropy < 70) {
      return 'Fort';
    } else {
      return 'Très fort';
    }
  }
}

module.exports = PasswordUtils;
