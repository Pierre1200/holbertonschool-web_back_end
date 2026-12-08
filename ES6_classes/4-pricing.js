// Tâche 4 : classe Pricing, un montant associé à une devise

import Currency from './3-currency';

export default class Pricing {
  // Passe par les setters pour contrôler la devise dès la construction
  constructor(amount, currency) {
    this.amount = amount;
    this.currency = currency;
  }

  // Montant : lecture
  get amount() {
    return this._amount;
  }

  // Montant : écriture
  set amount(value) {
    this._amount = value;
  }

  // Devise : lecture
  get currency() {
    return this._currency;
  }

  // Devise : écriture, refusée si la valeur n'est pas une instance de Currency
  set currency(value) {
    if (!(value instanceof Currency)) {
      throw new TypeError('Currency must be an instance of Currency');
    }
    this._currency = value;
  }

  // Texte au format « montant nom (code) »
  displayFullPrice() {
    return `${this._amount} ${this._currency.displayFullCurrency()}`;
  }

  // Convertit un montant selon un taux, sans passer par une instance
  static convertPrice(amount, conversionRate) {
    return amount * conversionRate;
  }
}
