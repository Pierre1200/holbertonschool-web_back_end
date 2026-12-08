// Tâche 6 : classe SkyHighBuilding, un gratte-ciel qui hérite de Building

import Building from './5-building';

export default class SkyHighBuilding extends Building {
  // Confie la surface à la classe mère, puis range le nombre d'étages
  constructor(sqft, floors) {
    super(sqft);
    this._floors = floors;
  }

  // Étages : lecture seule (la lecture de la surface est héritée de Building)
  get floors() {
    return this._floors;
  }

  // Message d'évacuation imposé par Building
  evacuationWarningMessage() {
    return `Evacuate slowly the ${this._floors} floors`;
  }
}
