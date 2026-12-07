export default function taskBlock(trueOrFalse) {
  const task = false;
  const task2 = true;

  if (trueOrFalse) {
    // Déclarations propres au bloc : elles masquent celles de la fonction
    // sans les écraser.
    const task = true;
    const task2 = false;
  }

  return [task, task2];
}
