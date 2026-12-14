// Tâche 2 : fonction qui compte les étudiants d'un fichier CSV, lu de façon synchrone

// Charge le module de lecture de fichiers
const fs = require('fs');

function countStudents(path) {
  let content;

  // Lit le fichier, ou lève une erreur s'il est indisponible
  try {
    content = fs.readFileSync(path, 'utf8');
  } catch (error) {
    throw new Error('Cannot load the database');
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
}

// Exporte la fonction pour les autres fichiers
module.exports = countStudents;
