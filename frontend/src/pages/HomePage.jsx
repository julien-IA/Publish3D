import React from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';

const HomePage = () => {
  return (
    <div className="homepage">
      <header className="homepage-header">
        <div className="container">
          <h1 className="logo">Publish3D</h1>
          <p className="tagline">Plateforme de Publication 3D pour Étudiants</p>
        </div>
      </header>

      <main className="homepage-main">
        <div className="container">
          <section className="hero">
            <h2>Maximisez votre visibilité sur les réseaux sociaux</h2>
            <p>
              Publiez vos créations 3D sur plusieurs plateformes simultanément, 
              créez votre CV professionnel et protégez vos œuvres.
            </p>
            <div className="cta-buttons">
              <Link to="/publication" className="btn btn-primary">
                Publier une œuvre
              </Link>
              <Link to="/cv" className="btn btn-secondary">
                Créer mon CV
              </Link>
            </div>
          </section>

          <section className="features">
            <div className="feature-grid">
              <div className="feature-card">
                <div className="feature-icon">📱</div>
                <h3>Publication Multi-Réseaux</h3>
                <p>
                  Publiez simultanément sur Instagram, LinkedIn, Twitter et TikTok 
                  pour maximiser votre visibilité.
                </p>
                <Link to="/publication" className="feature-link">
                  Commencer →
                </Link>
              </div>

              <div className="feature-card">
                <div className="feature-icon">📄</div>
                <h3>CV Intégré</h3>
                <p>
                  Créez et partagez facilement votre CV professionnel 
                  avec votre portfolio intégré.
                </p>
                <Link to="/cv" className="feature-link">
                  Créer mon CV →
                </Link>
              </div>

              <div className="feature-card">
                <div className="feature-icon">🛡️</div>
                <h3>Protection des Œuvres</h3>
                <p>
                  Protégez vos créations avec des watermarks et 
                  métadonnées de copyright.
                </p>
                <Link to="/protection" className="feature-link">
                  Protéger →
                </Link>
              </div>
            </div>
          </section>

          <section className="stats">
            <div className="stat-item">
              <div className="stat-number">4</div>
              <div className="stat-label">Réseaux sociaux</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">100%</div>
              <div className="stat-label">RGPD compliant</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">80%</div>
              <div className="stat-label">Gain de temps</div>
            </div>
          </section>
        </div>
      </main>

      <footer className="homepage-footer">
        <div className="container">
          <p>&copy; 2025 Publish3D - Plateforme pour étudiants en animation 3D</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
