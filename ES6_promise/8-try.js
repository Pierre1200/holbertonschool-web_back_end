// Tâche 8 : division qui lève une erreur quand le dénominateur vaut 0

// Refuse la division par zéro, renvoie le quotient sinon
export default function divideFunction(numerator, denominator) {
  if (denominator === 0) {
    throw new Error('cannot divide by 0');
  }
  return numerator / denominator;
}
