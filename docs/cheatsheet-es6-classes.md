# ES6 classes — fiche

Une section par notion du projet : ce que c'est, la syntaxe tirée des
tâches, quand s'en servir, et les questions qu'on peut te poser. Le cours
complet est dans `docs/course-es6-classes.md`.

## Commandes

Depuis `ES6_classes/`, sauf mention contraire.

| But | Commande |
| --- | --- |
| Passer sur Node 20 (à chaque nouveau terminal) | `nvm use` |
| Installer les dépendances | `npm install` |
| Lancer le test d'une tâche | `npm run dev 0-main.js` |
| Contrôler une tâche avec ESLint | `npm run lint 0-classroom.js` |
| Régénérer la fiche en PDF (depuis la racine) | `./scripts/build-cheatsheet-pdf.py docs/cheatsheet-es6-classes.md` |

## Vue d'ensemble des tâches

| Tâche | Fichier | Instruction clé |
| --- | --- | --- |
| 0 | `0-classroom.js` | `constructor(maxStudentsSize) { … }` |
| 1 | `1-make_classrooms.js` | `new ClassRoom(19)` |
| 2 | `2-hbtn_course.js` | `get name()` et `set name(value)` |
| 3 | `3-currency.js` | `displayFullCurrency() { … }` |
| 4 | `4-pricing.js` | `static convertPrice(amount, conversionRate)` |
| 5 | `5-building.js` | `this.constructor !== Building` |
| 6 | `6-sky_high.js` | `extends Building` et `super(sqft)` |
| 7 | `7-airport.js` | `get [Symbol.toStringTag]()` |
| 8 | `8-hbtn_class.js` | `[Symbol.toPrimitive](hint)` |
| 9 | `9-hoisting.js` | Classes déclarées avant d'être utilisées |
| 10 | `10-car.js` | `static get [Symbol.species]()` |

## Correspondances avant ES6 et ES6

| Besoin | Avant ES6 | ES6 |
| --- | --- | --- |
| Définir un moule à objets | `function Car(brand) { … }` | `class Car { constructor(brand) { … } }` |
| Ajouter une méthode | `Car.prototype.m = function () { … }` | `m() { … }` dans la classe |
| Ajouter une méthode statique | `Car.m = function () { … }` | `static m() { … }` |
| Ajouter un getter | `Object.defineProperty(Car.prototype, 'm', { get: … })` | `get m() { … }` |
| Hériter | `Fille.prototype = Object.create(Mere.prototype)` | `class Fille extends Mere` |
| Appeler le constructeur de la mère | `Mere.call(this, sqft)` | `super(sqft)` |

## 1. Classes et instances — tâches 0 et 1

**En bref.** Une classe est un moule à objets. `new` fabrique un objet, appelé
instance, et exécute le `constructor`, où `this` désigne cet objet.

```js
export default class ClassRoom {
  constructor(maxStudentsSize) {             // appelé par new
    this._maxStudentsSize = maxStudentsSize; // range la valeur dans l'objet
  }
}

const room = new ClassRoom(10);              // fabrique une instance
room._maxStudentsSize;                       // 10
```

**Quand s'en servir.** Quand plusieurs objets ont la même structure et les
mêmes traitements.

**Questions**

- *Que fait `new` ?* — Il crée un objet, le relie à la classe, exécute le
  `constructor`, puis renvoie l'objet.
- *Pourquoi un tiret bas devant `_maxStudentsSize` ?* — Convention : « usage
  interne ». Le langage ne protège rien.
- *Comment savoir si un objet vient d'une classe ?* — `room instanceof
  ClassRoom`. `typeof` répond `'object'` pour tous les objets.

## 2. Accesseurs `get` et `set` — tâche 2

**En bref.** Deux méthodes qui s'utilisent comme une propriété : lire exécute
`get`, affecter exécute `set`. Le setter peut refuser une valeur.

```js
constructor(name) {
  this.name = name;                  // sans tiret bas : passe par le setter
}

get name() {                         // c1.name
  return this._name;
}

set name(value) {                    // c1.name = 'Python 101'
  if (typeof value !== 'string') {
    throw new TypeError('Name must be a string');
  }
  this._name = value;                // avec tiret bas : stocke la valeur
}
```

**Quand s'en servir.** Pour contrôler une valeur avant de la stocker, ou en
calculer une à la lecture.

**Questions**

- *Pourquoi `this.name` dans le constructeur ?* — Pour passer par le setter :
  le contrôle vaut aussi à la création.
- *Comment vérifier un tableau de chaînes ?* — `Array.isArray(value)`, puis
  `value.every((s) => typeof s === 'string')`.
- *Comment rendre un attribut en lecture seule ?* — Un getter sans setter.

## 3. Méthodes et méthodes statiques — tâches 3 et 4

**En bref.** Une méthode s'appelle sur une instance et utilise ses données. Une
méthode statique s'appelle sur la classe, sans instance.

```js
displayFullCurrency() {                       // méthode
  return `${this._name} (${this._code})`;     // données de l'instance
}

static convertPrice(amount, conversionRate) { // méthode statique
  return amount * conversionRate;             // ses arguments seulement
}

dollar.displayFullCurrency();                 // 'Dollars ($)'
Pricing.convertPrice(100, 2);                 // 200
```

**Quand s'en servir.** Statique : le traitement concerne la classe, mais n'a
besoin des données d'aucun objet.

**Questions**

- *Méthode ou getter ?* — La méthode s'appelle avec des parenthèses et peut
  recevoir des arguments ; le getter se lit comme une propriété.
- *Peut-on appeler une méthode statique sur une instance ?* — Non :
  `TypeError: p.convertPrice is not a function`.
- *Chaque instance a-t-elle sa copie des méthodes ?* — Non, elles sont rangées
  une seule fois, sur le prototype de la classe.

## 4. Héritage et classe abstraite — tâches 5 et 6

**En bref.** Avec `extends`, une classe fille récupère le contenu de sa mère.
Une classe abstraite est une mère qui impose des méthodes à ses filles.

```js
class SkyHighBuilding extends Building { // fille de Building
  constructor(sqft, floors) {
    super(sqft);                         // constructeur de la mère, en premier
    this._floors = floors;               // attribut propre à la fille
  }

  evacuationWarningMessage() {           // méthode imposée par Building
    return `Evacuate slowly the ${this._floors} floors`;
  }
}

// Constructeur de Building : refuse une fille sans la méthode
if (this.constructor !== Building && typeof this.evacuationWarningMessage !== 'function') {
  throw new Error('Class extending Building must override evacuationWarningMessage');
}
```

**Quand s'en servir.** Quand une classe est un cas particulier d'une autre : un
gratte-ciel est un bâtiment.

**Questions**

- *Que fait `super(sqft)` ?* — Il exécute le constructeur de la mère. Il doit
  passer avant tout usage de `this`.
- *Que vaut `this.constructor` ?* — La classe utilisée avec `new`.
- *Existe-t-il un mot-clé `abstract` ?* — Pas en JavaScript : on écrit le
  contrôle dans le constructeur de la mère.

## 5. Symboles et métaprogrammation — tâches 7, 8 et 10

**En bref.** Un symbole est une valeur unique, utilisable comme nom de
propriété. La métaprogrammation consiste à modifier le comportement du langage,
ici grâce à des symboles qu'il fournit.

| Symbole | Décide de | Exemple |
| --- | --- | --- |
| `Symbol.toStringTag` | L'étiquette de l'objet | `airport.toString()` donne `[object SFO]` |
| `Symbol.toPrimitive` | La conversion en nombre ou en texte | `Number(hc)` donne `12` |
| `Symbol.species` | La classe des objets dérivés | `tc1.cloneCar()` donne un `TestCar` |

```js
get [Symbol.toStringTag]() {     // crochets : nom calculé
  return this._code;
}

[Symbol.toPrimitive](hint) {     // hint : type souhaité
  if (hint === 'number') {
    return this._size;           // Number(hc)
  }
  return this._location;         // String(hc) et les autres cas
}

static get [Symbol.species]() {
  return this;                   // en statique, this est la classe
}

cloneCar() {
  const Species = this.constructor[Symbol.species];
  return new Species();          // nouvel objet, attributs vides
}
```

**Quand s'en servir.** Pour changer la façon dont JavaScript décrit, convertit
ou dérive un objet.

**Questions**

- *Pourquoi des crochets ?* — Le nom du membre est la valeur du symbole, pas le
  texte écrit.
- *Quelles valeurs prend `hint` ?* — `'number'`, `'string'`, ou `'default'` sans
  préférence.
- *Pourquoi pas `new Car()` dans `cloneCar` ?* — Le clone d'un `TestCar` serait
  un `Car`.

## 6. Hoisting — tâche 9

**En bref.** Avant l'exécution, JavaScript repère les déclarations. Une
`function` est utilisable avant sa ligne ; une `class`, seulement après.

```js
new HolbertonClass(2019, 'San Francisco'); // ReferenceError : trop tôt
class HolbertonClass { }
new HolbertonClass(2019, 'San Francisco'); // correct
```

**Quand s'en servir.** Rien à écrire : on déclare les classes d'abord, on crée
les objets ensuite.

**Questions**

- *Quelle erreur si la classe est utilisée trop tôt ?* — `ReferenceError: Cannot
  access 'HolbertonClass' before initialization`.
- *Et une `function` ?* — Elle est utilisable partout dans le fichier.

## Glossaire

| Terme | Définition |
| --- | --- |
| Accesseur | Méthode utilisée comme une propriété : `get` lit, `set` écrit |
| Attribut | Donnée rangée dans un objet, comme `_name` |
| Classe | Moule à objets : attributs et méthodes communs |
| Classe abstraite | Classe mère qui impose des méthodes à ses filles |
| Classe fille | Classe qui hérite d'une autre |
| Classe mère | Classe dont une autre hérite |
| Constructeur | Méthode `constructor`, exécutée par `new` |
| Conversion | Changement du type d'une valeur (*cast*) |
| Getter | Accesseur en lecture, `get` |
| Héritage | Récupération du contenu d'une classe mère, avec `extends` |
| Hoisting | Repérage des déclarations avant l'exécution |
| Instance | Objet fabriqué par une classe, avec `new` |
| `instanceof` | Teste si un objet vient d'une classe |
| Métaprogrammation | Modification du comportement du langage lui-même |
| Méthode | Fonction rangée dans une classe |
| Méthode statique | Méthode appelée sur la classe, avec `static` |
| Prototype | Objet où la classe range les méthodes de ses instances |
| Redéfinir | Réécrire dans la fille une méthode de la mère (*override*) |
| Setter | Accesseur en écriture, `set` |
| `super` | Désigne la classe mère ; `super(…)` appelle son constructeur |
| Symbole | Valeur unique, utilisable comme nom de propriété |
| `this` | L'instance dans une méthode, la classe dans un membre statique |
| `throw` | Déclenche une erreur et interrompt l'exécution |
| `TypeError` | Erreur : valeur du mauvais type |
| Valeur primitive | Valeur simple : nombre, chaîne, booléen |
