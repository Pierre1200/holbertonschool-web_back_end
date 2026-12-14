// Tâche 7 : serveur Express qui affiche la liste des étudiants

// Charge Express et la fonction de la tâche 3
const express = require('express');
const countStudents = require('./3-read_file_async');

// Récupère le nom de la base, passé en argument du programme
const database = process.argv[2] || '';

// Crée l'application
const app = express();

// Répond à la page d'accueil
app.get('/', (request, response) => {
  response.type('text/plain');
  response.send('Hello Holberton School!');
});

// Répond la liste des étudiants, ou un message d'erreur si la base est indisponible
app.get('/students', (request, response) => {
  const title = 'This is the list of our students';

  response.type('text/plain');
  countStudents(database)
    .then((report) => response.send(`${title}\n${report}`))
    .catch((error) => response.send(`${title}\n${error.message}`));
});

// Écoute les requêtes sur le port 1245
app.listen(1245);

// Exporte l'application pour les autres fichiers
module.exports = app;
