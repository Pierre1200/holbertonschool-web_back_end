// Tâche 4 : petit serveur HTTP avec le module http de Node

// Charge le module http
const http = require('http');

// Crée le serveur, qui répond le même texte à toutes les adresses
const app = http.createServer((request, response) => {
  response.writeHead(200, { 'Content-Type': 'text/plain' });
  response.end('Hello Holberton School!');
});

// Écoute les requêtes sur le port 1245
app.listen(1245);

// Exporte le serveur pour les autres fichiers
module.exports = app;
