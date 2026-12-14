// Tâche 3 : fonction qui compte les étudiants d'un fichier CSV, lu de façon asynchrone

// Charge le module de lecture de fichiers
const fs = require('fs');

function countStudents(path) {
  // Renvoie une promesse, réglée à la fin de la lecture
  return new Promise((resolve, reject) => {
    fs.readFile(path, 'utf8', (error, content) => {
      // Rompt la promesse si le fichier est indisponible
      if (error) {
        reject(new Error('Cannot load the database'));
        return;
      }

      // Garde les lignes non vides, sans la ligne d'en-tête
      const lines = content.split('\n').filter((line) => line.trim() !== '');
      const students = lines.slice(1);

      // Affiche le nombre total d'étudiants
      console.log(`Number of students: ${students.length}`);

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

      // Affiche le nombre et la liste des prénoms de chaque filière
      for (const [field, names] of Object.entries(fields)) {
        console.log(`Number of students in ${field}: ${names.length}. List: ${names.join(', ')}`);
      }

      // Tient la promesse : le traitement est terminé
      resolve();
    });
  });
}

// Exporte la fonction pour les autres fichiers
module.exports = countStudents;
