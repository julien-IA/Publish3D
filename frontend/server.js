const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const HOST = '0.0.0.0';

// Simple HTML template for React app
const htmlTemplate = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Publish3D - Plateforme de Publication 3D</title>
    <style>
        body {
            margin: 0;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
                'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
                sans-serif;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
        }
        #root {
            min-height: 100vh;
        }
        .app {
            padding: 20px;
            text-align: center;
        }
        .logo {
            height: 40vmin;
            pointer-events: none;
        }
        .header {
            background-color: #282c34;
            padding: 20px;
            color: white;
        }
        .content {
            padding: 40px;
        }
        .button {
            background-color: #61dafb;
            border: none;
            color: white;
            padding: 15px 32px;
            text-align: center;
            text-decoration: none;
            display: inline-block;
            font-size: 16px;
            margin: 4px 2px;
            cursor: pointer;
            border-radius: 4px;
        }
        .button:hover {
            background-color: #21a0c4;
        }
        .features {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            margin: 40px 0;
        }
        .feature {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            border: 1px solid #e9ecef;
        }
    </style>
</head>
<body>
    <div id="root">
        <div class="app">
            <div class="header">
                <h1>🚀 Publish3D</h1>
                <p>Plateforme de Publication 3D</p>
            </div>
            <div class="content">
                <h2>Bienvenue sur Publish3D</h2>
                <p>Votre plateforme complète pour la publication et le partage d'œuvres 3D</p>
                
                <div class="features">
                    <div class="feature">
                        <h3>📱 Publication Multi-Réseaux</h3>
                        <p>Publiez vos œuvres 3D sur Instagram, LinkedIn, Twitter et TikTok</p>
                    </div>
                    <div class="feature">
                        <h3>📄 CV Intégré</h3>
                        <p>Créez et partagez votre CV avec des templates modernes</p>
                    </div>
                    <div class="feature">
                        <h3>🔗 QR Codes</h3>
                        <p>Générez des QR codes pour partager facilement vos créations</p>
                    </div>
                    <div class="feature">
                        <h3>📊 Analytics</h3>
                        <p>Suivez les performances de vos publications</p>
                    </div>
                </div>
                
                <button class="button" onclick="alert('Fonctionnalité en cours de développement')">
                    Commencer
                </button>
                
                <div style="margin-top: 40px; padding: 20px; background: #e3f2fd; border-radius: 8px;">
                    <h3>🔧 Informations Techniques</h3>
                    <p><strong>Frontend:</strong> React avec Parcel</p>
                    <p><strong>Backend:</strong> Node.js/Express</p>
                    <p><strong>Base de données:</strong> PostgreSQL</p>
                    <p><strong>Port:</strong> 3000</p>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
`;

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(htmlTemplate);
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`🚀 Frontend server running on http://${HOST}:${PORT}`);
  console.log('✅ Publish3D Frontend is ready!');
  console.log('📱 Application React simulée avec succès');
});
