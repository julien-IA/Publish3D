# Publish3D MVP Deployment Script (PowerShell)
Write-Host "Deploiement du MVP Publish3D..." -ForegroundColor Green

# Verifier que Docker est installe
try {
    docker --version | Out-Null
    Write-Host "Docker detecte" -ForegroundColor Green
} catch {
    Write-Host "Docker n'est pas installe. Veuillez installer Docker d'abord." -ForegroundColor Red
    exit 1
}

try {
    docker-compose --version | Out-Null
    Write-Host "Docker Compose detecte" -ForegroundColor Green
} catch {
    Write-Host "Docker Compose n'est pas installe. Veuillez installer Docker Compose d'abord." -ForegroundColor Red
    exit 1
}

# Arreter les conteneurs existants
Write-Host "Arret des conteneurs existants..." -ForegroundColor Yellow
docker-compose down

# Nettoyer les images Docker
Write-Host "Nettoyage des images Docker..." -ForegroundColor Yellow
docker system prune -f

# Construire et demarrer les services
Write-Host "Construction et demarrage des services..." -ForegroundColor Yellow
docker-compose up --build -d

# Attendre que les services soient prets
Write-Host "Attente du demarrage des services..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

# Verifier le statut des services
Write-Host "Verification du statut des services..." -ForegroundColor Cyan
docker-compose ps

# Verifier la sante du backend
Write-Host "Verification de la sante du backend..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001/health" -UseBasicParsing
    Write-Host "Backend accessible" -ForegroundColor Green
} catch {
    Write-Host "Backend non accessible" -ForegroundColor Yellow
}

# Verifier la sante du frontend
Write-Host "Verification de la sante du frontend..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing
    Write-Host "Frontend accessible" -ForegroundColor Green
} catch {
    Write-Host "Frontend non accessible" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Deploiement termine !" -ForegroundColor Green
Write-Host ""
Write-Host "URLs d'acces :" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "   Backend API: http://localhost:3001" -ForegroundColor White
Write-Host "   Health Check: http://localhost:3001/health" -ForegroundColor White
Write-Host ""
Write-Host "Commandes utiles :" -ForegroundColor Cyan
Write-Host "   Voir les logs: docker-compose logs -f" -ForegroundColor White
Write-Host "   Arreter: docker-compose down" -ForegroundColor White
Write-Host "   Redemarrer: docker-compose restart" -ForegroundColor White
Write-Host ""
Write-Host "Le MVP est maintenant accessible !" -ForegroundColor Green