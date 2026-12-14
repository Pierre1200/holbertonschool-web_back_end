// Tâche 6 : petit serveur HTTP avec Express

// Charge Express
const express = require('express');

// Crée l'application
const app = express();

// Répond à la page d'accueil
app.get('/', (request, response) => {
  response.send('Hello Holberton School!');
});

// Écoute les requêtes sur le port 1245
app.listen(1245);

// Exporte l'application pour les autres fichiers
module.exports = app;
