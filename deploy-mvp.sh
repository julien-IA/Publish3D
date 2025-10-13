#!/bin/bash

# Publish3D MVP Deployment Script
echo "🚀 Déploiement du MVP Publish3D..."

# Vérifier que Docker est installé
if ! command -v docker &> /dev/null; then
    echo "❌ Docker n'est pas installé. Veuillez installer Docker d'abord."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose n'est pas installé. Veuillez installer Docker Compose d'abord."
    exit 1
fi

# Arrêter les conteneurs existants
echo "🛑 Arrêt des conteneurs existants..."
docker-compose down

# Nettoyer les images Docker
echo "🧹 Nettoyage des images Docker..."
docker system prune -f

# Construire et démarrer les services
echo "🔨 Construction et démarrage des services..."
docker-compose up --build -d

# Attendre que les services soient prêts
echo "⏳ Attente du démarrage des services..."
sleep 30

# Vérifier le statut des services
echo "📊 Vérification du statut des services..."
docker-compose ps

# Vérifier la santé du backend
echo "🏥 Vérification de la santé du backend..."
curl -f http://localhost:3001/health || echo "⚠️ Backend non accessible"

# Vérifier la santé du frontend
echo "🏥 Vérification de la santé du frontend..."
curl -f http://localhost:3000 || echo "⚠️ Frontend non accessible"

echo ""
echo "✅ Déploiement terminé !"
echo ""
echo "🌐 URLs d'accès :"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:3001"
echo "   Health Check: http://localhost:3001/health"
echo ""
echo "📋 Commandes utiles :"
echo "   Voir les logs: docker-compose logs -f"
echo "   Arrêter: docker-compose down"
echo "   Redémarrer: docker-compose restart"
echo ""
echo "🎯 Le MVP est maintenant accessible !"
