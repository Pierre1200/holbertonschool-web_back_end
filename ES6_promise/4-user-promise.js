// Tâche 4 : promesse déjà tenue avec le prénom et le nom reçus

// Renvoie une promesse tenue dont la valeur regroupe le prénom et le nom
export default function signUpUser(firstName, lastName) {
  return Promise.resolve({ firstName, lastName });
}
