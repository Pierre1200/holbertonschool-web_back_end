// Tâche 3 : attendre ensemble l'envoi de la photo et la création de l'utilisateur

// Fonctions de l'API simulée, qui renvoient chacune une promesse
import { uploadPhoto, createUser } from './utils';

// Affiche la photo et le nom une fois les deux promesses tenues, un message d'échec sinon
export default function handleProfileSignup() {
  return Promise.all([uploadPhoto(), createUser()])
    .then(([photo, user]) => {
      console.log(`${photo.body} ${user.firstName} ${user.lastName}`);
    })
    .catch(() => console.log('Signup system offline'));
}
