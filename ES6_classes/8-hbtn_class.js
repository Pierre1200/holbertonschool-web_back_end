// Tâche 8 : classe HolbertonClass, convertible en nombre ou en chaîne

export default class HolbertonClass {
  // Range la taille et le lieu dans les propriétés internes
  constructor(size, location) {
    this._size = size;
    this._location = location;
  }

  // Conversion : la taille pour un nombre, le lieu sinon
  [Symbol.toPrimitive](hint) {
    if (hint === 'number') {
      return this._size;
    }
    return this._location;
  }
}
