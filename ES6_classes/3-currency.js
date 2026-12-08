// Tâche 3 : classe Currency et méthode qui affiche une devise en toutes lettres

export default class Currency {
  // Range le code et le nom dans les propriétés internes
  constructor(code, name) {
    this._code = code;
    this._name = name;
  }

  // Code : lecture
  get code() {
    return this._code;
  }

  // Code : écriture
  set code(value) {
    this._code = value;
  }

  // Nom : lecture
  get name() {
    return this._name;
  }

  // Nom : écriture
  set name(value) {
    this._name = value;
  }

  // Texte au format « nom (code) »
  displayFullCurrency() {
    return `${this._name} (${this._code})`;
  }
}
