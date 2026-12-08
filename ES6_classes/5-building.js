// Tâche 5 : classe abstraite Building, qui impose une méthode à ses classes filles

export default class Building {
  // Refuse une classe fille sans evacuationWarningMessage, puis range la surface
  constructor(sqft) {
    if (this.constructor !== Building && typeof this.evacuationWarningMessage !== 'function') {
      throw new Error('Class extending Building must override evacuationWarningMessage');
    }
    this._sqft = sqft;
  }

  // Surface : lecture seule
  get sqft() {
    return this._sqft;
  }
}
