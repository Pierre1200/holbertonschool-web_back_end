// Tâche 8 : association des adresses et des contrôleurs

// Charge Express et les deux contrôleurs
import express from 'express';
import AppController from '../controllers/AppController';
import StudentsController from '../controllers/StudentsController';

// Crée le routeur
const router = express.Router();

// Relie chaque adresse à une méthode de contrôleur
router.get('/', AppController.getHomepage);
router.get('/students', StudentsController.getAllStudents);
router.get('/students/:major', StudentsController.getAllStudentsByMajor);

// Exporte le routeur pour le serveur
export default router;
