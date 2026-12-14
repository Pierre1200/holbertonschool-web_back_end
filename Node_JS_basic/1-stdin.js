// Tâche 1 : programme qui demande un nom et l'affiche

// Affiche la question
process.stdout.write('Welcome to Holberton School, what is your name?\n');

// Affiche le nom dès qu'une saisie arrive
process.stdin.on('data', (data) => {
  process.stdout.write(`Your name is: ${data}`);
});

// Affiche le message de fermeture quand la saisie est terminée
process.stdin.on('end', () => {
  process.stdout.write('This important software is now closing\n');
});
