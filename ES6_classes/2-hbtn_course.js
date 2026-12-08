// Tâche 2 : classe HolbertonCourse aux attributs validés et exposés par des accesseurs

export default class HolbertonCourse {
  // Passe par les setters pour valider les trois attributs dès la construction
  constructor(name, length, students) {
    this.name = name;
    this.length = length;
    this.students = students;
  }

  // Nom : lecture
  get name() {
    return this._name;
  }

  // Nom : écriture, refusée si la valeur n'est pas une chaîne
  set name(value) {
    if (typeof value !== 'string') {
      throw new TypeError('Name must be a string');
    }
    this._name = value;
  }

  // Durée : lecture
  get length() {
    return this._length;
  }

  // Durée : écriture, refusée si la valeur n'est pas un nombre
  set length(value) {
    if (typeof value !== 'number') {
      throw new TypeError('Length must be a number');
    }
    this._length = value;
  }

  // Étudiants : lecture
  get students() {
    return this._students;
  }

  // Étudiants : écriture, refusée si la valeur n'est pas un tableau de chaînes
  set students(value) {
    if (!Array.isArray(value) || !value.every((student) => typeof student === 'string')) {
      throw new TypeError('Students must be an array of strings');
    }
    this._students = value;
  }
}
