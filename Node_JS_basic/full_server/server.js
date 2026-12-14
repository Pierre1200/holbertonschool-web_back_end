// Tâche 8 : serveur Express, point d'entrée du programme

// Charge Express et les routes
import express from 'express';
import router from './routes/index';

// Crée l'application et lui donne les routes
const app = express();
app.use(router);

// Écoute les requêtes sur le port 1245
app.listen(1245);

// Exporte l'application pour les tests
export default app;
