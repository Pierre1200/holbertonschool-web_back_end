// Tâche 5 : serveur HTTP qui affiche la liste des étudiants

// Charge le module http et la fonction de la tâche 3
const http = require('http');
const countStudents = require('./3-read_file_async');

// Récupère le nom de la base, passé en argument du programme
const database = process.argv[2] || '';

// Crée le serveur, qui répond selon l'adresse demandée
const app = http.createServer((request, response) => {
  response.setHeader('Content-Type', 'text/plain');

  if (request.url === '/') {
    // Page d'accueil
    response.end('Hello Holberton School!');
  } else if (request.url === '/students') {
    // Liste des étudiants, ou message d'erreur si la base est indisponible
    response.write('This is the list of our students\n');
    countStudents(database)
      .then((report) => response.end(report))
      .catch((error) => response.end(error.message));
  } else {
    // Adresse inconnue
    response.statusCode = 404;
    response.end('Not found');
  }
});

// Écoute les requêtes sur le port 1245
app.listen(1245);

// Exporte le serveur pour les autres fichiers
module.exports = app;
