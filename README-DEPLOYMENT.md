# 🚀 Déploiement MVP Publish3D

## Vue d'ensemble

Ce guide vous permet de déployer rapidement le MVP de Publish3D avec les User Stories 1 et 2 implémentées :

- **User Story 1** : Publication Multi-Réseaux (Instagram, LinkedIn, Twitter, TikTok)
- **User Story 2** : CV Intégré et Diffusible (4 templates, QR codes, analytics)

## Prérequis

- Docker Desktop installé et démarré
- Docker Compose installé
- Ports 3000 et 3001 disponibles

## Déploiement rapide

### Windows (PowerShell)
```powershell
.\deploy-mvp.ps1
```

### Linux/macOS (Bash)
```bash
chmod +x deploy-mvp.sh
./deploy-mvp.sh
```

### Déploiement manuel
```bash
# Arrêter les conteneurs existants
docker-compose down

# Construire et démarrer les services
docker-compose up --build -d

# Vérifier le statut
docker-compose ps
```

## Accès à l'application

Une fois déployé, l'application est accessible à :

- **Frontend** : http://localhost:3000
- **Backend API** : http://localhost:3001
- **Health Check** : http://localhost:3001/health

## Architecture du déploiement

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   PostgreSQL    │
│   React/Vite    │◄──►│   Node.js       │◄──►│   Database      │
│   Port 3000     │    │   Port 3001     │    │   Port 5432     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Services déployés

### Frontend (React/Vite)
- Interface utilisateur moderne
- Templates CV (moderne, classique, créatif, minimaliste)
- Génération de QR codes
- Analytics et suivi des vues
- Gestion des comptes sociaux
- Publication multi-réseaux

### Backend (Node.js/Express)
- API REST complète
- Authentification JWT
- Gestion des profils CV
- Services de publication
- Intégration OAuth 2.0
- Analytics et métriques

### Base de données (PostgreSQL)
- Stockage des profils utilisateurs
- Comptes sociaux liés
- Historique des publications
- Métadonnées CV

## Fonctionnalités disponibles

### User Story 1 - Publication Multi-Réseaux
- ✅ Connexion aux comptes sociaux (Instagram, LinkedIn, Twitter, TikTok)
- ✅ Upload et gestion des œuvres 3D
- ✅ Publication simultanée sur plusieurs réseaux
- ✅ Planification des publications
- ✅ Suivi du statut des publications

### User Story 2 - CV Intégré et Diffusible
- ✅ Constructeur de CV avec formulaires
- ✅ 4 templates de CV (moderne, classique, créatif, minimaliste)
- ✅ Prévisualisation en temps réel
- ✅ Génération de QR codes pour le partage
- ✅ Partage via liens sécurisés
- ✅ Analytics et suivi des vues
- ✅ Export/Import des données CV

## Commandes utiles

### Gestion des conteneurs
```bash
# Voir les logs en temps réel
docker-compose logs -f

# Voir les logs d'un service spécifique
docker-compose logs -f frontend
docker-compose logs -f backend

# Redémarrer un service
docker-compose restart frontend

# Arrêter tous les services
docker-compose down

# Arrêter et supprimer les volumes
docker-compose down -v
```

### Maintenance
```bash
# Nettoyer les images Docker
docker system prune -f

# Reconstruire les images
docker-compose build --no-cache

# Vérifier l'utilisation des ressources
docker stats
```

## Configuration

### Variables d'environnement

Le déploiement utilise des valeurs par défaut pour le développement :

- **Base de données** : PostgreSQL local
- **JWT Secret** : Clé de développement
- **CORS** : Autorise localhost:3000
- **Ports** : 3000 (frontend), 3001 (backend), 5432 (database)

### Personnalisation

Pour modifier la configuration :

1. Éditez `docker-compose.yml`
2. Modifiez les variables d'environnement
3. Redéployez avec `docker-compose up --build -d`

## Dépannage

### Problèmes courants

**Port déjà utilisé**
```bash
# Vérifier les ports utilisés
netstat -tulpn | grep :3000
netstat -tulpn | grep :3001

# Arrêter les processus utilisant les ports
sudo lsof -ti:3000 | xargs kill -9
sudo lsof -ti:3001 | xargs kill -9
```

**Conteneurs ne démarrent pas**
```bash
# Vérifier les logs d'erreur
docker-compose logs

# Redémarrer avec reconstruction
docker-compose down
docker-compose up --build -d
```

**Base de données inaccessible**
```bash
# Vérifier le statut PostgreSQL
docker-compose ps postgres

# Redémarrer la base de données
docker-compose restart postgres
```

### Vérification de la santé

```bash
# Vérifier tous les services
curl http://localhost:3001/health

# Vérifier le frontend
curl http://localhost:3000

# Vérifier la base de données
docker-compose exec postgres psql -U publish3d -d publish3d -c "SELECT version();"
```

## Données de test

Le MVP inclut des données de démonstration :

- Comptes sociaux simulés
- Profils CV d'exemple
- Analytics de test
- Publications fictives

## Prochaines étapes

Après le déploiement du MVP :

1. **Tester les fonctionnalités** via l'interface web
2. **Valider les User Stories** 1 et 2
3. **Implémenter la User Story 3** (Protection des œuvres)
4. **Préparer le déploiement en production**

## Support

En cas de problème :

1. Vérifiez les logs : `docker-compose logs -f`
2. Consultez ce guide de dépannage
3. Vérifiez que Docker Desktop est démarré
4. Assurez-vous que les ports sont disponibles

---

**🎯 Le MVP Publish3D est maintenant déployé et prêt à être testé !**
