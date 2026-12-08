// Tâche 1 : fonction qui fabrique trois salles aux tailles imposées

import ClassRoom from './0-classroom';

export default function initializeRooms() {
  // Une instance par taille, dans l'ordre demandé
  return [new ClassRoom(19), new ClassRoom(20), new ClassRoom(34)];
}
