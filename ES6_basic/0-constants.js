export function taskFirst() {
  // Valeur affectée une seule fois : const.
  const task = 'I prefer const when I can.';
  return task;
}

export function getLast() {
  return ' is okay';
}

export function taskNext() {
  // Valeur complétée après sa déclaration : let.
  let combination = 'But sometimes let';
  combination += getLast();

  return combination;
}
