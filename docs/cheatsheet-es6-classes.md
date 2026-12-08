# ES6 classes — fiche

Une section par notion du projet : ce que c'est, la syntaxe tirée des
tâches, quand s'en servir, et les questions qu'on peut te poser.

## Commandes

Depuis `ES6_classes/`, sauf mention contraire.

| But | Commande |
| --- | --- |
| Passer sur Node 20 (à chaque nouveau terminal) | `nvm use` |
| Installer les dépendances | `npm install` |
| Lancer le test d'une tâche | `npm run dev 0-main.js` |
| Contrôler une tâche avec ESLint | `npm run lint 0-classroom.js` |
| Régénérer la fiche en PDF (depuis la racine) | `./scripts/build-cheatsheet-pdf.py docs/cheatsheet-es6-classes.md` |

## 1. Définir une classe

**En bref.** Une classe est un moule à objets : elle décrit ce que contiennent
et ce que savent faire les objets qu'on en tire. `new` fabrique un exemplaire,
appelé instance, en passant les arguments au `constructor`.

```js
export default class ClassRoom {       // export par défaut : un seul par fichier
  constructor(maxStudentsSize) {       // appelé par new, reçoit les arguments
    this._maxStudentsSize = maxStudentsSize; // this : l'objet en construction
  }
}
```

```js
const room = new ClassRoom(10);  // fabrique une instance
room._maxStudentsSize;           // 10
```

**Quand s'en servir.** Dès que plusieurs objets partagent la même structure et
les mêmes traitements. Pour une donnée seule et sans comportement, un objet
littéral suffit.

**Questions**

- *Que fait `new` exactement ?* — Il crée un objet vide, le lie au prototype de
  la classe, exécute le `constructor` avec `this` pointant sur cet objet, puis
  renvoie l'objet.
- *Que vaut une classe sans `constructor` ?* — Elle en reçoit un implicite et
  vide : `new` fonctionne, mais les arguments passés sont perdus.
- *Pourquoi le tiret bas de `_maxStudentsSize` ?* — Une convention qui signale
  « usage interne ». Le langage ne protège rien : la propriété reste lisible et
  modifiable de l'extérieur.
- *Classe ou fonction constructrice ?* — Même mécanisme de prototypes dessous.
  La classe est une écriture plus lisible, et elle interdit l'appel sans `new`.

## 2. Accesseurs : `get` et `set`

**En bref.** Un getter et un setter sont deux méthodes qui s'utilisent comme
une propriété : lire exécute `get`, affecter exécute `set`. Le setter peut
refuser une valeur.

```js
constructor(name) {
  this.name = name;                  // sans tiret bas : passe par le setter
}

get name() {                         // c1.name
  return this._name;
}

set name(value) {                    // c1.name = 'Python 101'
  if (typeof value !== 'string') {   // contrôle du type
    throw new TypeError('Name must be a string');
  }
  this._name = value;                // avec tiret bas : stocke la valeur
}
```

**Quand s'en servir.** Pour contrôler une valeur avant de la stocker, ou
calculer une valeur à la lecture.

**Questions**

- *Pourquoi `this.name` et non `this._name` dans le constructeur ?* — Pour
  passer par le setter : le contrôle vaut aussi à la création, sans être
  réécrit.
- *Comment vérifier un tableau de chaînes ?* — `Array.isArray(value)`, puis
  `value.every((s) => typeof s === 'string')`. `typeof` répond `'object'` pour
  un tableau.
- *Que fait `throw` ?* — Il déclenche une erreur et interrompt l'exécution,
  sauf si un `try/catch` l'intercepte.

## 3. Méthodes

**En bref.** Une méthode est une fonction rangée dans une classe. Chaque
instance peut l'appeler, et `this` y désigne cette instance.

```js
displayFullCurrency() {                   // ni function, ni virgule après
  return `${this._name} (${this._code})`; // lit les données de l'instance
}
```

```js
const dollar = new Currency('$', 'Dollars');
dollar.displayFullCurrency();    // 'Dollars ($)'
```

**Quand s'en servir.** Pour une action ou un calcul qui s'appuie sur les
données de l'objet.

**Questions**

- *Méthode ou getter ?* — La méthode s'appelle avec des parenthèses et peut
  recevoir des arguments. Le getter se lit comme une propriété, sans argument.
- *Chaque instance a-t-elle sa copie de la méthode ?* — Non, elle est rangée
  une seule fois, sur le prototype de la classe, et partagée.

## 4. Méthodes statiques

**En bref.** Une méthode statique appartient à la classe, pas à ses instances.
Elle s'appelle sur le nom de la classe, sans `new`.

```js
static convertPrice(amount, conversionRate) { // static : rattachée à la classe
  return amount * conversionRate;             // n'utilise que ses arguments
}
```

```js
Pricing.convertPrice(100, 2);    // 200
```

**Quand s'en servir.** Pour un traitement lié au sujet de la classe, mais qui
n'a besoin des données d'aucune instance.

**Questions**

- *Peut-on l'appeler sur une instance ?* — Non :
  `TypeError: p.convertPrice is not a function`.
- *Pourquoi `convertPrice` est-elle statique ?* — Elle ne lit jamais `this` :
  créer un prix pour convertir un montant serait inutile.
- *Comment vérifier qu'un objet vient d'une classe ?* — par
  `value instanceof Currency`. `typeof` répond `'object'` pour n'importe quel objet.

## 5. Classe abstraite

**En bref.** Une classe abstraite est une classe mère qui sert de base commune
et impose des méthodes à ses classes filles. JavaScript n'a pas de mot-clé pour
cela : le contrôle s'écrit dans le constructeur.

```js
constructor(sqft) {
  if (this.constructor !== Building                          // une fille...
      && typeof this.evacuationWarningMessage !== 'function') { // ...sans la méthode
    throw new Error('Class extending Building must override evacuationWarningMessage');
  }
  this._sqft = sqft;
}
```

```js
class TestBuilding extends Building {}  // fille de Building
new TestBuilding(200);                  // Error : méthode manquante
```

**Quand s'en servir.** Quand plusieurs classes partagent une base, mais que
chacune doit fournir sa propre version d'une méthode.

**Questions**

- *Que vaut `this.constructor` ?* — La classe utilisée avec `new` :
  `TestBuilding` pour `new TestBuilding(200)`.
- *Pourquoi le contrôle est-il dans le constructeur de la mère ?* — Il
  s'exécute à la création de chaque objet d'une classe fille.
- *Comment rendre un attribut en lecture seule ?* — Un getter sans setter.

## 6. Héritage : `extends` et `super`

**En bref.** Avec `extends`, une classe fille récupère les attributs et les
méthodes d'une classe mère. Elle peut en ajouter ou les redéfinir.

```js
class SkyHighBuilding extends Building { // fille de Building
  constructor(sqft, floors) {
    super(sqft);                         // constructeur de la mère
    this._floors = floors;               // attribut propre à la fille
  }

  evacuationWarningMessage() {           // méthode redéfinie
    return `Evacuate slowly the ${this._floors} floors`;
  }
}
```

**Quand s'en servir.** Quand une classe est un cas particulier d'une autre : un
gratte-ciel est un bâtiment.

**Questions**

- *Que fait `super(sqft)` ?* — Il exécute le constructeur de la mère, qui range
  la surface. Il doit passer avant tout usage de `this`.
- *Et si la fille n'a pas de constructeur ?* — Celui de la mère est appelé
  automatiquement, avec les mêmes arguments.
- *Pourquoi ne pas réécrire le getter `sqft` ?* — Il est hérité de `Building`.

## 7. Symboles et métaprogrammation

**En bref.** Un symbole est une valeur unique, utilisable comme nom de
propriété. JavaScript en fournit quelques-uns pour régler son propre
comportement : c'est de la métaprogrammation.

```js
get [Symbol.toStringTag]() {  // crochets : nom calculé, ici un symbole
  return this._code;          // étiquette de l'objet
}
```

```js
airportSF.toString();         // '[object SFO]' au lieu de '[object Object]'
```

**Quand s'en servir.** Pour changer la façon dont JavaScript traite un objet :
le décrire, le convertir, le parcourir.

**Questions**

- *Pourquoi des crochets autour de `Symbol.toStringTag` ?* — Le nom du getter
  est la valeur du symbole, pas le texte écrit.
- *Pourquoi ne pas redéfinir `toString()` ?* — `console.log` n'afficherait pas
  l'étiquette `[SFO]` devant l'objet.
- *Deux symboles peuvent-ils être égaux ?* — Non, chaque appel en crée un
  nouveau : `Symbol('a') === Symbol('a')` vaut `false`.

## 8. Conversion en valeur primitive

**En bref.** La méthode nommée `Symbol.toPrimitive` décide de ce que devient un
objet converti en valeur simple : nombre ou chaîne.

```js
[Symbol.toPrimitive](hint) {  // hint : type souhaité, fourni par JavaScript
  if (hint === 'number') {    // Number(hc)
    return this._size;
  }
  return this._location;      // String(hc) et les autres cas
}
```

```js
Number(hc);                   // 12
String(hc);                   // 'Mezzanine'
```

**Quand s'en servir.** Quand un objet a un sens naturel sous forme de nombre ou
de texte.

**Questions**

- *Quelles valeurs prend `hint` ?* — `'number'`, `'string'` ou `'default'` quand
  JavaScript n'a pas de préférence.
- *Que se passe-t-il sans cette méthode ?* — `Number(hc)` donne `NaN` et
  `String(hc)` donne `[object Object]`.
- *Pourquoi pas de `get`, comme pour `toStringTag` ?* — C'est une méthode : elle
  reçoit un argument.

## 9. Hoisting

**En bref.** Le hoisting (« hissage ») est le repérage des déclarations avant
l'exécution. Une `function` est utilisable avant sa déclaration ; une `class`,
comme `const` et `let`, seulement après.

```js
new HolbertonClass(2019, 'San Francisco'); // ReferenceError : trop tôt
class HolbertonClass { }
new HolbertonClass(2019, 'San Francisco'); // correct
```

**Quand s'en servir.** Rien à écrire : déclarer les classes en haut du fichier,
créer les objets ensuite.

**Questions**

- *Une classe est-elle hissée ?* — Sa déclaration est repérée, mais elle reste
  inaccessible jusqu'à sa ligne : `Cannot access … before initialization`.
- *Et une fonction ?* — Une `function` est hissée entièrement : on peut
  l'appeler plus haut dans le fichier.

## 10. Cloner avec `Symbol.species`

**En bref.** `Symbol.species` (« espèce ») est le nom sous lequel une classe
indique quelle classe utiliser pour fabriquer de nouveaux objets à partir des
siens.

```js
static get [Symbol.species]() {  // lu sur la classe
  return this;                   // this : la classe elle-même
}

cloneCar() {
  const Species = this.constructor[Symbol.species]; // classe de l'objet
  return new Species();                             // nouvel objet vide
}
```

**Quand s'en servir.** Quand une méthode de la classe mère crée des objets et
doit s'adapter aux classes filles.

**Questions**

- *Pourquoi pas `new Car()` ?* — Le clone d'un `TestCar` serait un `Car`, et non
  un `TestCar`.
- *Que vaut `this` dans un membre statique ?* — La classe, et non une instance.
- *Le clone copie-t-il les valeurs ?* — Non, `new Species()` ne reçoit aucun
  argument : les attributs valent `undefined`.

## Glossaire

- **Accesseur** — Méthode utilisée comme une propriété : `get` pour lire, `set` pour écrire.
- **Classe** — Moule décrivant la structure et les méthodes d'une famille d'objets.
- **Classe abstraite** — Classe mère qui impose des méthodes à ses classes filles.
- **Constructeur** — Méthode appelée par `new`, où les arguments sont rangés dans l'objet.
- **Conversion** (*cast*) — Changement du type d'une valeur, par exemple avec `Number(…)`.
- **Export par défaut** — Valeur principale d'un module, importée sans accolades.
- **Héritage** — Une classe fille récupère le contenu d'une classe mère, par `extends`.
- **Hoisting** — Repérage des déclarations avant l'exécution du code.
- **Instance** — Objet fabriqué à partir d'une classe par `new`.
- **`instanceof`** — Opérateur qui teste si un objet a été fabriqué par une classe.
- **Métaprogrammation** — Modifier le fonctionnement du langage lui-même.
- **Méthode** — Fonction rangée dans une classe, appelée sur une instance.
- **Méthode statique** — Méthode appelée sur la classe elle-même, sans instance.
- **Propriété** — Couple nom et valeur porté par un objet.
- **Prototype** — Objet où une classe range ses méthodes, partagé par ses instances.
- **Redéfinir** (*override*) — Écrire dans la fille une méthode prévue par la mère.
- **`super`** — Dans une classe fille, désigne la classe mère ; `super(…)` appelle son constructeur.
- **Symbole** — Valeur unique, utilisable comme nom de propriété.
- **`this`** — Dans un constructeur ou une méthode, l'objet sur lequel on travaille.
- **`TypeError`** — Erreur standard pour une valeur du mauvais type.
- **Valeur primitive** — Valeur simple (nombre, chaîne, booléen), par opposition à un objet.
