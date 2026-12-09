// Tâche 2 : trois gestionnaires branchés sur une promesse reçue

// Traite le succès, puis l'échec, puis la fin de la promesse, et renvoie la chaîne obtenue
export default function handleResponseFromAPI(promise) {
  return promise
    .then(() => ({ status: 200, body: 'success' }))
    .catch(() => new Error())
    .finally(() => console.log('Got a response from the API'));
}
