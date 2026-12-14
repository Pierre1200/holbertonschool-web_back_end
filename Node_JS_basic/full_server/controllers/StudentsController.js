// Tâche 8 : contrôleur des pages sur les étudiants

// Charge la fonction de lecture de la base
import readDatabase from '../utils';

export default class StudentsController {
  // Répond le nombre et la liste des étudiants de chaque filière
  static getAllStudents(request, response) {
    readDatabase(process.argv[2])
      .then((fields) => {
        const report = ['This is the list of our students'];

        // Trie les filières par ordre alphabétique, sans tenir compte de la casse
        const names = Object.keys(fields)
          .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

        // Ajoute une ligne par filière
        names.forEach((name) => {
          const students = fields[name];
          report.push(`Number of students in ${name}: ${students.length}. List: ${students.join(', ')}`);
        });

        response.status(200).send(report.join('\n'));
      })
      .catch(() => response.status(500).send('Cannot load the database'));
  }

  // Répond la liste des étudiants d'une seule filière
  static getAllStudentsByMajor(request, response) {
    const { major } = request.params;

    // Refuse toute filière autre que CS ou SWE
    if (major !== 'CS' && major !== 'SWE') {
      response.status(500).send('Major parameter must be CS or SWE');
      return;
    }

    readDatabase(process.argv[2])
      .then((fields) => {
        const students = fields[major] || [];
        response.status(200).send(`List: ${students.join(', ')}`);
      })
      .catch(() => response.status(500).send('Cannot load the database'));
  }
}
