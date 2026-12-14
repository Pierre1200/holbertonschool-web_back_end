// Tâche 8 : lecture asynchrone de la base des étudiants

// Charge le module de lecture de fichiers
import fs from 'fs';

export default function readDatabase(path) {
  // Renvoie une promesse, réglée à la fin de la lecture
  return new Promise((resolve, reject) => {
    fs.readFile(path, 'utf8', (error, content) => {
      // Rompt la promesse avec l'erreur reçue si le fichier est inaccessible
      if (error) {
        reject(error);
        return;
      }

      // Garde les lignes non vides, sans la ligne d'en-tête
      const lines = content.split('\n').filter((line) => line.trim() !== '');
      const students = lines.slice(1);

      // Range les prénoms par filière
      const fields = {};
      students.forEach((student) => {
        const columns = student.split(',');
        const firstname = columns[0];
        const field = columns[3];
        if (!fields[field]) {
          fields[field] = [];
        }
        fields[field].push(firstname);
      });

      // Tient la promesse avec les prénoms rangés par filière
      resolve(fields);
    });
  });
}
