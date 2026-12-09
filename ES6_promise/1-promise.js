// Tâche 1 : promesse tenue ou rompue selon le paramètre reçu

// Tient la promesse avec la réponse si success est vrai, la rompt avec une erreur sinon
export default function getFullResponseFromAPI(success) {
  return new Promise((resolve, reject) => {
    if (success) {
      resolve({ status: 200, body: 'Success' });
    } else {
      reject(new Error('The fake API is not working currently'));
    }
  });
}
