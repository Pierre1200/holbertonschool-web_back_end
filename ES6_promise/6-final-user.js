// Tâche 6 : bilan de deux promesses, qu'elles soient tenues ou rompues

// Fonctions des tâches 4 et 5 : inscription tenue, envoi de photo rompu
import signUpUser from './4-user-promise';
import uploadPhoto from './5-photo-reject';

// Attend que les deux promesses soient réglées, puis renvoie l'état et la valeur de chacune
export default function handleProfileSignup(firstName, lastName, fileName) {
  return Promise.allSettled([signUpUser(firstName, lastName), uploadPhoto(fileName)])
    .then((results) => results.map((result) => ({
      status: result.status,
      value: result.status === 'fulfilled' ? result.value : String(result.reason),
    })));
}
