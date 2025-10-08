# Quickstart Guide: Application MVP pour Étudiants Animation 3D

**Created**: 2025-01-27  
**Feature**: [specs/003-construit-un-mvp/spec.md](specs/003-construit-un-mvp/spec.md)

## Vue d'ensemble

Cette application MVP permet aux étudiants en animation 3D de :
- Publier leurs créations sur plusieurs réseaux sociaux simultanément
- Créer et partager un CV professionnel
- Protéger leurs œuvres contre le plagiat

## Architecture

### Frontend (React.js + Vite)
- Interface utilisateur moderne et responsive
- Stockage local des CV et œuvres (respect RGPD)
- Gestion des comptes sociaux liés
- Outils de protection des créations

### Backend (Node.js + Express)
- API REST pour l'authentification et les intégrations
- Stockage minimal des métadonnées uniquement
- Gestion des tokens OAuth pour les réseaux sociaux
- Services de protection des contenus

## Installation et Configuration

### Prérequis
- Node.js 18+
- npm ou yarn
- Comptes sur les réseaux sociaux (Instagram, LinkedIn, Twitter, TikTok)

### Installation Frontend
```bash
cd frontend
npm install
npm run dev
```

### Installation Backend
```bash
cd backend
npm install
npm run dev
```

### Variables d'environnement
```bash
# Backend (.env)
NODE_ENV=development
PORT=3001
JWT_SECRET=your_jwt_secret
DATABASE_URL=postgresql://user:password@localhost:5432/publish3d

# OAuth credentials
INSTAGRAM_CLIENT_ID=your_instagram_client_id
INSTAGRAM_CLIENT_SECRET=your_instagram_client_secret
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
TWITTER_CLIENT_ID=your_twitter_client_id
TWITTER_CLIENT_SECRET=your_twitter_client_secret
TIKTOK_CLIENT_ID=your_tiktok_client_id
TIKTOK_CLIENT_SECRET=your_tiktok_client_secret
```

## Utilisation

### 1. Création de compte
- Accéder à l'application web
- S'inscrire avec email et nom d'affichage
- Accepter les conditions RGPD

### 2. Connexion des comptes sociaux
- Aller dans "Paramètres" > "Comptes sociaux"
- Cliquer sur "Connecter" pour chaque plateforme
- Autoriser l'accès via OAuth
- Vérifier la connexion réussie

### 3. Publication d'une œuvre
- Aller dans "Mes œuvres"
- Cliquer sur "Ajouter une œuvre"
- Sélectionner le fichier (image/vidéo)
- Configurer les paramètres de protection
- Choisir les réseaux sociaux cibles
- Ajouter description et hashtags
- Programmer ou publier immédiatement

### 4. Création du CV
- Aller dans "Mon CV"
- Remplir les informations personnelles
- Ajouter formations et expériences
- Sélectionner les œuvres du portfolio
- Activer le partage public
- Copier le lien partageable

### 5. Protection des œuvres
- Sélectionner une œuvre
- Activer "Protection"
- Configurer le watermark (texte, position, opacité)
- Ajouter métadonnées de copyright
- Appliquer la protection avant publication

## Fonctionnalités principales

### Publication Multi-Réseaux
- Publication simultanée sur Instagram, LinkedIn, Twitter, TikTok
- Programmation des publications
- Gestion des erreurs et retry automatique
- Historique des publications

### CV Professionnel
- Création de CV avec portfolio intégré
- Partage via lien sécurisé
- Mise à jour en temps réel
- Statistiques de vues

### Protection des Contenus
- Watermark automatique
- Métadonnées de copyright
- Hash de protection
- Traçabilité des publications

## Sécurité et RGPD

### Données stockées localement
- CV complet et œuvres
- Préférences utilisateur
- Historique des publications
- Paramètres de protection

### Données stockées serveur (minimales)
- Profil utilisateur (email, nom)
- Tokens OAuth chiffrés
- Métadonnées des publications
- Statistiques anonymisées

### Droits utilisateur
- Suppression complète du compte
- Export des données locales
- Modification des préférences
- Révocation des autorisations sociales

## Développement

### Structure du projet
```
publish3d/
├── frontend/          # React.js + Vite
├── backend/           # Node.js + Express
├── docs/             # Documentation
└── specs/            # Spécifications
```

### Tests
```bash
# Tests unitaires
npm run test

# Tests d'intégration
npm run test:integration

# Tests E2E
npm run test:e2e
```

### Déploiement
```bash
# Build production
npm run build

# Déploiement Docker
docker-compose up -d
```

## Support

### Problèmes courants
- **Connexion sociale échouée** : Vérifier les credentials OAuth
- **Publication échouée** : Vérifier les limites de taille de fichier
- **CV non accessible** : Vérifier que le partage est activé

### Logs et debugging
- Frontend : Console du navigateur
- Backend : Logs dans `/logs/app.log`
- API : Monitoring via `/health` endpoint

## Roadmap

### Version 1.1
- Support de plus de réseaux sociaux
- Templates de CV personnalisables
- Analytics avancées

### Version 1.2
- Application mobile
- Collaboration en équipe
- Intégration portfolio externe
