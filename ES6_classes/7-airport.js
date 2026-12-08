// Tâche 7 : classe Airport, décrite par défaut par le code de l'aéroport

export default class Airport {
  // Range le nom et le code dans les propriétés internes
  constructor(name, code) {
    this._name = name;
    this._code = code;
  }

  // Étiquette affichée dans la description par défaut de l'objet
  get [Symbol.toStringTag]() {
    return this._code;
  }
}
