// Tâche 9 : exécuter une fonction sous surveillance et consigner son résultat ou son erreur

// Range le résultat ou l'erreur dans la file, puis le message de fin dans tous les cas
export default function guardrail(mathFunction) {
  const queue = [];
  try {
    queue.push(mathFunction());
  } catch (error) {
    queue.push(String(error));
  } finally {
    queue.push('Guardrail was processed');
  }
  return queue;
}
