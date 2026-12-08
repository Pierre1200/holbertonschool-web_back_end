// Tâche 10 : classe Car, capable de fabriquer un nouvel objet de sa propre classe

export default class Car {
  // Range la marque, le moteur et la couleur dans les propriétés internes
  constructor(brand, motor, color) {
    this._brand = brand;
    this._motor = motor;
    this._color = color;
  }

  // Classe à utiliser pour fabriquer les clones : celle de l'objet cloné
  static get [Symbol.species]() {
    return this;
  }

  // Nouvel objet de la même classe, aux attributs vides
  cloneCar() {
    const Species = this.constructor[Symbol.species];
    return new Species();
  }
}
