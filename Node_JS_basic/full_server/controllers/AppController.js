// Tâche 8 : contrôleur de la page d'accueil

export default class AppController {
  // Répond le message d'accueil
  static getHomepage(request, response) {
    response.status(200).send('Hello Holberton School!');
  }
}
