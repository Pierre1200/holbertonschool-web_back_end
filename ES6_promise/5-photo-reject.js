// Tâche 5 : promesse déjà rompue avec une erreur qui nomme le fichier

// Renvoie une promesse rompue dont l'erreur indique le fichier refusé
export default function uploadPhoto(filename) {
  return Promise.reject(new Error(`${filename} cannot be processed`));
}
