# ES6 classes — cours

Ce cours reprend les notions du projet ES6 classes dans l'ordre où il faut les
comprendre, avec les exemples des tâches. La fiche
`docs/cheatsheet-es6-classes.md` en est le résumé à garder sous la main.

## Avant de commencer

**Objectifs du projet.** À la fin, tu dois savoir expliquer sans aide :

- comment définir une classe ;
- comment ajouter des méthodes à une classe ;
- pourquoi et comment ajouter une méthode statique ;
- comment faire hériter une classe d'une autre ;
- la métaprogrammation et les symboles.

**Comment lire ce cours.** Les rappels d'abord, puis les chapitres dans
l'ordre. Chacun se termine par les erreurs fréquentes. Tous les résultats
cités ont été obtenus en exécutant le code avec Node 20.15.1.
L'auto-évaluation, à la fin, sert à vérifier que tout est acquis.

## Rappels — les bases à avoir

### Les objets

Un **objet** regroupe des propriétés. Chacune associe une clé à une valeur :

```js
const room = { size: 10 };

room.size;      // 10 : lecture
room.size = 12; // modification
room.color;     // undefined : la propriété n'existe pas
```

Entre crochets, la clé est **calculée** : `{ [key]: 1 }` crée une propriété
dont le nom est la valeur de la variable `key`. Les symboles du chapitre 6
s'en servent.

### Le type d'une valeur

`typeof` donne le type d'une valeur, sous forme de texte :

| Expression | Résultat |
| --- | --- |
| `typeof 'ES6'` | `'string'` |
| `typeof 12` | `'number'` |
| `typeof undefined` | `'undefined'` |
| `typeof (() => 1)` | `'function'` |
| `typeof []` | `'object'` |
| `typeof null` | `'object'` |

Pour reconnaître un tableau, il faut `Array.isArray(value)`.

### Les gabarits de chaîne

Entre accents graves, `${…}` est remplacé par une valeur :

```js
`${name} (${code})` // 'Dollars ($)' si name vaut 'Dollars' et code '$'
```

### Les modules

| Forme | Export | Import |
| --- | --- | --- |
| Par défaut, un seul par fichier | `export default class Car` | `import Car from './10-car'` |
| Nommé, autant qu'on veut | `export class Car` | `import { Car } from './10-car'` |

Dans les fichiers de tâches, l'import s'écrit sans `.js` : ESLint refuse
l'extension.

### Les erreurs

`throw` déclenche une erreur et interrompt l'exécution. `try` et `catch`
permettent de l'intercepter :

```js
try {
  throw new TypeError('Name must be a string');
  // rien n'est exécuté ici
} catch (err) {
  console.log(err.message); // 'Name must be a string'
}
```

| Erreur | Signification |
| --- | --- |
| `Error` | Erreur générale |
| `TypeError` | Valeur du mauvais type, ou opération impossible sur elle |
| `ReferenceError` | Nom inconnu, ou utilisé trop tôt |
| `RangeError` | Limite dépassée, par exemple trop d'appels imbriqués |
| `SyntaxError` | Code mal écrit : rien ne s'exécute |

## Chapitre 1 — Classes et instances

### Le moule et les objets

Une **classe** est un moule : elle décrit des objets qui se ressemblent.
Chaque objet fabriqué avec ce moule est une **instance**. La classe
`ClassRoom` décrit ce qu'est une salle ; une salle de 10 places en est une
instance.

### L'écriture

```js
export default class ClassRoom {
  constructor(maxStudentsSize) {             // reçoit 10
    this._maxStudentsSize = maxStudentsSize; // range 10 dans l'objet
  }
}

const room = new ClassRoom(10);
console.log(room); // ClassRoom { _maxStudentsSize: 10 }
```

- **`class ClassRoom`** : le nom d'une classe prend une majuscule, par
  convention.
- **`constructor`** : le constructeur, exécuté à chaque `new`. Son nom est
  imposé, et il n'y en a qu'un par classe.
- **`this`** : l'objet en cours de fabrication.

### Ce que fait `new`

`new ClassRoom(10)` effectue quatre étapes :

- créer un objet vide ;
- le relier à la classe `ClassRoom` ;
- exécuter le constructeur, où `this` est cet objet ;
- renvoyer l'objet.

### Plusieurs instances

Chaque `new` fabrique un objet distinct. La tâche 1 en crée trois :

```js
return [new ClassRoom(19), new ClassRoom(20), new ClassRoom(34)];
```

Deux instances ne sont jamais égales, même avec le même contenu :
`new ClassRoom(10) === new ClassRoom(10)` vaut `false`. Pour savoir si un
objet vient d'une classe, on utilise `room instanceof ClassRoom`.

### Le tiret bas

`_maxStudentsSize` signale un attribut **interne**, à ne pas toucher depuis
l'extérieur. Ce n'est qu'une convention : JavaScript laisse tout le monde le
lire et le modifier.

### Erreurs fréquentes

- **Oublier `new`** : `TypeError: Class constructor ClassRoom cannot be
  invoked without 'new'`.
- **Oublier `this`** : `_maxStudentsSize = 10` donne `ReferenceError:
  _maxStudentsSize is not defined`.
- **Mettre une virgule entre deux méthodes**, comme dans un objet :
  `SyntaxError: Unexpected token ','`.
- **Écrire `function` devant une méthode** : `SyntaxError: Unexpected
  identifier`.
- **Mettre des accolades à l'import d'un export par défaut** :
  `TypeError: … is not a constructor`.

## Chapitre 2 — Méthodes et accesseurs

### La méthode

Une **méthode** est une fonction rangée dans une classe. On l'appelle sur une
instance, et `this` y désigne cette instance (tâche 3) :

```js
displayFullCurrency() {
  return `${this._name} (${this._code})`;
}

const dollar = new Currency('$', 'Dollars');
dollar.displayFullCurrency(); // 'Dollars ($)' : this est dollar
```

Les attributs sont propres à chaque instance. Les méthodes, elles, sont
rangées une seule fois, dans un objet relié à la classe et appelé
**prototype** : toutes les instances partagent la même méthode.

### Le getter et le setter

Un **accesseur** est une méthode qui s'utilise comme une propriété, sans
parenthèses (tâche 2) :

```js
get name() {         // getter : accesseur en lecture
  return this._name;
}

set name(value) {    // setter : accesseur en écriture
  this._name = value;
}
```

| Code | Ce qui s'exécute |
| --- | --- |
| `c1.name` | `get name()` |
| `c1.name = 'Python 101'` | `set name('Python 101')` |

Sans setter, l'attribut est en **lecture seule** : c'est le cas de `sqft` à la
tâche 5.

### Contrôler une valeur

Le setter peut refuser une valeur avant de la stocker :

```js
set name(value) {
  if (typeof value !== 'string') {
    throw new TypeError('Name must be a string');
  }
  this._name = value; // atteint seulement si le type est bon
}
```

Pour un tableau de chaînes, deux contrôles sont nécessaires :

```js
if (!Array.isArray(value) || !value.every((student) => typeof student === 'string')) {
  throw new TypeError('Students must be an array of strings');
}
```

`every` répond `true` si **tous** les éléments passent le test.

### Passer par le setter dès la création

```js
constructor(name, length, students) {
  this.name = name; // sans tiret bas : appelle set name
  this.length = length;
  this.students = students;
}
```

Le contrôle est écrit une seule fois et vaut à la création comme à la
modification. Avec `this._name = name`, la valeur serait stockée sans contrôle.

### Erreurs fréquentes

- **Oublier le tiret bas dans un accesseur** : `this.name = value` dans
  `set name` rappelle le setter sans fin. `RangeError: Maximum call stack size
  exceeded`.
- **Mettre des parenthèses à un getter** : `c1.name()` donne `TypeError:
  c1.name is not a function`.
- **Oublier celles d'une méthode** : `dollar.displayFullCurrency` désigne la
  méthode sans l'exécuter.
- **Affecter un attribut en lecture seule** : `TypeError: Cannot set property
  sqft of #<Building> which has only a getter`.
- **Croire le setter infranchissable** : `c1._name = 12` et
  `c1.students.push(12)` ne passent pas par lui et sont acceptés.

## Chapitre 3 — Méthodes statiques

### L'écriture

Une **méthode statique** appartient à la classe, pas à ses instances
(tâche 4) :

```js
static convertPrice(amount, conversionRate) {
  return amount * conversionRate;
}

Pricing.convertPrice(100, 2); // 200, sans aucun new
```

### Pourquoi une méthode statique

`convertPrice` parle de prix : sa place est dans `Pricing`. Mais elle n'utilise
que ses deux arguments, jamais `this`. Fabriquer un prix pour l'appeler serait
inutile.

| | Méthode | Méthode statique |
| --- | --- | --- |
| Appel | `p.displayFullPrice()` | `Pricing.convertPrice(100, 2)` |
| `this` désigne | L'instance | La classe |
| Sert à | Utiliser les données d'un objet | Rendre un service lié à la classe |

### Un objet dans un objet

Dans la même tâche, l'attribut `_currency` contient un objet `Currency` entier.
`Pricing` peut donc utiliser ses méthodes au lieu de les réécrire :

```js
displayFullPrice() {
  return `${this._amount} ${this._currency.displayFullCurrency()}`;
}
// '100 Euro (EUR)'
```

Le setter vérifie que la devise est bien une instance de `Currency` :

```js
if (!(value instanceof Currency)) {
  throw new TypeError('Currency must be an instance of Currency');
}
```

### Erreurs fréquentes

- **Appeler une méthode statique sur une instance** : `TypeError:
  p.convertPrice is not a function`.
- **Appeler une méthode ordinaire sur la classe** : même erreur dans l'autre
  sens, avec `Pricing.displayFullPrice()`.
- **Oublier les parenthèses après `!`** : `!value instanceof Currency` inverse
  d'abord `value`, et le contrôle ne se déclenche jamais.

## Chapitre 4 — Héritage et classes abstraites

### Hériter

L'**héritage** fabrique une classe à partir d'une autre. La classe **fille**
récupère les attributs et les méthodes de la classe **mère**, et y ajoute les
siens (tâche 6) :

```js
export default class SkyHighBuilding extends Building {
  constructor(sqft, floors) {
    super(sqft);           // la mère range la surface
    this._floors = floors; // la fille range les étages
  }

  get floors() {
    return this._floors;
  }
}
```

| Code, avec `new SkyHighBuilding(140, 60)` | Résultat | Origine |
| --- | --- | --- |
| `building.sqft` | `140` | Getter hérité de `Building` |
| `building.floors` | `60` | Getter de `SkyHighBuilding` |
| `building instanceof SkyHighBuilding` | `true` | Sa propre classe |
| `building instanceof Building` | `true` | Sa classe mère |

L'héritage convient quand on peut dire « est un » : un gratte-ciel **est un**
bâtiment. Un prix n'est pas une devise, il en **contient** une : à la tâche 4,
on range un objet dans un autre.

### Le mot-clé `super`

`super(sqft)` exécute le constructeur de la mère. Dans une fille, `this`
n'existe pas avant cet appel.

Si la fille n'a pas de constructeur, celui de la mère est appelé
automatiquement, avec les mêmes arguments. C'est le cas de
`class TestCar extends Car {}` à la tâche 10.

### Redéfinir une méthode

**Redéfinir** (*override*), c'est écrire dans la fille une méthode de même nom
que celle de la mère : celle de la fille l'emporte. La version de la mère reste
accessible avec `super.method()`.

### La classe abstraite

Une **classe abstraite** sert de base commune et impose des méthodes à ses
filles. `Building` exige `evacuationWarningMessage`, car chaque type de bâtiment
a son propre message (tâche 5). JavaScript n'a pas de mot-clé `abstract` : le
contrôle s'écrit dans le constructeur.

```js
constructor(sqft) {
  if (this.constructor !== Building && typeof this.evacuationWarningMessage !== 'function') {
    throw new Error('Class extending Building must override evacuationWarningMessage');
  }
  this._sqft = sqft;
}
```

`this.constructor` est la classe utilisée avec `new` :

| Création | Est-ce une fille ? | A-t-elle la méthode ? | Résultat |
| --- | --- | --- | --- |
| `new Building(100)` | Non | Non | Acceptée |
| `new TestBuilding(200)` | Oui | Non | `Error` |
| `new SkyHighBuilding(140, 60)` | Oui | Oui | Acceptée |

### Erreurs fréquentes

- **Oublier `super`, ou utiliser `this` avant** : `ReferenceError: Must call
  super constructor in derived class before accessing 'this'…`.
- **Oublier l'argument de `super`** : `super()` laisse la surface à
  `undefined`, sans erreur.
- **Se tromper dans le nom de la méthode imposée** :
  `evacuationwarningmessage` n'est pas reconnue, et la création échoue.
- **Oublier `this.constructor !== Building`** : `new Building(100)` échoue
  aussi.

## Chapitre 5 — Hoisting

### Le principe

Avant d'exécuter un fichier, JavaScript repère ses déclarations : c'est le
**hoisting** (« hissage »). Utiliser un nom au-dessus de sa déclaration donne :

| Déclaration | Utilisation trop tôt |
| --- | --- |
| `function f() { … }` | Fonctionne |
| `class A { … }` | `ReferenceError: Cannot access 'A' before initialization` |
| `const` ou `let` | La même erreur |

C'est la première erreur de la tâche 9 : `new HolbertonClass(…)` précédait
`class HolbertonClass`.

### Ce qui compte est le moment de l'exécution

```js
function make() {
  return new A(); // exécuté seulement à l'appel de make
}

class A {}

make();           // fonctionne : A est déclarée à ce moment-là
```

### L'ordre à suivre

- les `import` ;
- les classes ;
- les objets fabriqués avec ces classes ;
- l'export par défaut.

### Les autres erreurs de la tâche 9

| Code d'origine | Problème | Correction |
| --- | --- | --- |
| `constructor(firstName, lastName)` | `holbertonClass` n'est pas reçu | Ajouter le troisième paramètre |
| `return this.holbertonClass` | Le getter s'appelle lui-même | `return this._holbertonClass` |
| `self._firstName` | `self` vient de Python | `this._firstName` |
| `export const listOfStudents` | Le test importe un export par défaut | `export default listOfStudents` |

### Erreurs fréquentes

- **Croire qu'une classe se comporte comme une fonction** : seule la `function`
  est utilisable avant sa déclaration.
- **Écrire `export default const list = …`** : `SyntaxError: Unexpected token
  'const'`. Il faut deux instructions.

## Chapitre 6 — Symboles et métaprogrammation

### Le symbole

Un **symbole** est une valeur unique, que l'on peut utiliser comme nom de
propriété :

```js
Symbol('a') === Symbol('a'); // false : deux symboles sont toujours différents

const key = Symbol('key');
const object = { [key]: 2 }; // crochets : clé calculée
object[key];                 // 2
object.key;                  // undefined : ce n'est pas le texte 'key'
```

Comme il est unique, un symbole ne peut pas entrer en conflit avec une autre
propriété. JavaScript en profite pour réserver des noms sans gêner ceux du
programmeur.

### La métaprogrammation

**Métaprogrammer**, c'est agir sur le fonctionnement du langage lui-même.
JavaScript fournit des symboles tout prêts : une classe qui définit un membre
portant l'un de ces noms change la façon dont ses objets sont traités.

| Symbole | Ce qu'il règle | Tâche |
| --- | --- | --- |
| `Symbol.toStringTag` | La description de l'objet | 7 |
| `Symbol.toPrimitive` | La conversion en valeur simple | 8 |
| `Symbol.species` | La classe des objets dérivés | 10 |
| `Symbol.iterator` | Le parcours avec `for…of` | Projet ES6 basic |

### Décrire un objet : `Symbol.toStringTag`

Tout objet a une méthode `toString()`, qui donne par défaut `[object Object]`.
Ce symbole remplace le second mot :

```js
get [Symbol.toStringTag]() {
  return this._code;
}

airportSF.toString();   // '[object SFO]'
console.log(airportSF); // Airport [SFO] { _name: …, _code: 'SFO' }
```

Redéfinir `toString()` ne suffirait pas : `console.log` n'afficherait pas
`[SFO]`.

### Convertir un objet : `Symbol.toPrimitive`

Une **valeur primitive** est une valeur simple : nombre, chaîne, booléen. Cette
méthode décide de ce que devient l'objet quand JavaScript en a besoin :

```js
[Symbol.toPrimitive](hint) {
  if (hint === 'number') {
    return this._size;
  }
  return this._location;
}
```

`hint` (« indice ») est le type souhaité, fourni par JavaScript :

| Code | `hint` | Résultat |
| --- | --- | --- |
| `Number(hc)` | `'number'` | `12` |
| `hc * 2` | `'number'` | `24` |
| `hc > 10` | `'number'` | `true` |
| `String(hc)` | `'string'` | `'Mezzanine'` |
| `hc + 1` | `'default'` | `'Mezzanine1'` |

Dans la dernière ligne, `+` peut additionner ou coller du texte : JavaScript
n'a pas de préférence, d'où `'default'`.

### Fabriquer un objet de la même classe : `Symbol.species`

```js
static get [Symbol.species]() {
  return this;                                      // la classe
}

cloneCar() {
  const Species = this.constructor[Symbol.species]; // la classe à utiliser
  return new Species();
}
```

Avec `class TestCar extends Car {}`, l'appel `tc1.cloneCar()` se déroule ainsi :

- `this` est `tc1`, donc `this.constructor` est `TestCar` ;
- `TestCar[Symbol.species]` exécute le getter hérité de `Car` ;
- dans ce getter statique, `this` est `TestCar`, qui est renvoyée ;
- `new Species()` équivaut à `new TestCar()`.

Sans argument, les attributs valent `undefined` : `cloneCar` crée un objet de
même classe, sans copier les valeurs.

JavaScript consulte ce symbole pour ses propres classes, comme `Array` avec
`map`. Pour `Car`, c'est `cloneCar` qui le lit.

### Erreurs fréquentes

- **Oublier les crochets** : `get toStringTag()` crée une propriété ordinaire,
  sans effet sur la description.
- **Renvoyer autre chose qu'une chaîne dans `toStringTag`** : l'étiquette est
  ignorée, on retrouve `[object Object]`.
- **Écrire `'Number'` avec une majuscule** dans `toPrimitive` : le test échoue
  toujours et `Number(hc)` donne `NaN`.
- **Écrire `new Car()` dans `cloneCar`** : le clone d'un `TestCar` est un `Car`.
- **Écrire `new Symbol()`** : `TypeError: Symbol is not a constructor`.

## Récapitulatif

| Tâche | Notion | À retenir |
| --- | --- | --- |
| 0 | Classe | Le constructeur range les valeurs dans `this` |
| 1 | Instances | Un `new` par objet |
| 2 | Accesseurs | Sans tiret bas : le setter ; avec : le stockage |
| 3 | Méthode | Utilise les données de l'instance, avec `this` |
| 4 | Méthode statique | S'appelle sur la classe |
| 5 | Classe abstraite | Contrôle écrit dans le constructeur de la mère |
| 6 | Héritage | `extends`, puis `super` avant `this` |
| 7 | `Symbol.toStringTag` | Étiquette de l'objet |
| 8 | `Symbol.toPrimitive` | Conversion selon `hint` |
| 9 | Hoisting | Une classe se déclare avant d'être utilisée |
| 10 | `Symbol.species` | Classe à utiliser pour créer un objet dérivé |

## Auto-évaluation

### Questions

- Q1. Quelle différence entre une classe et une instance ?
- Q2. Quand le constructeur est-il exécuté ?
- Q3. Que vaut `new ClassRoom(10) === new ClassRoom(10)` ?
- Q4. Le tiret bas de `_name` protège-t-il l'attribut ?
- Q5. Pourquoi écrire `this.name = name` dans le constructeur de la tâche 2 ?
- Q6. Que se passe-t-il si `set name` contient `this.name = value` ?
- Q7. Pourquoi `convertPrice` est-elle statique ?
- Q8. Que fait `super(sqft)`, et où le placer ?
- Q9. Pourquoi `new TestBuilding(200)` échoue-t-il à la tâche 5 ?
- Q10. Peut-on utiliser une classe avant sa déclaration ?
- Q11. Qu'est-ce qu'un symbole ?
- Q12. Pourquoi des crochets dans `get [Symbol.toStringTag]()` ?
- Q13. Que contient `hint` quand on écrit `Number(hc)` ?
- Q14. Que désigne `this` dans un membre statique ?

### Réponses

- R1. La classe est le moule, l'instance est un objet fabriqué avec.
- R2. À chaque `new`.
- R3. `false` : ce sont deux objets distincts.
- R4. Non, c'est une convention : l'attribut reste lisible et modifiable.
- R5. Pour passer par le setter, qui contrôle le type dès la création.
- R6. Le setter s'appelle sans fin : `RangeError: Maximum call stack size
  exceeded`.
- R7. Elle n'utilise que ses arguments : aucune instance n'est nécessaire.
- R8. Il exécute le constructeur de la mère ; à placer avant tout `this`.
- R9. `TestBuilding` n'a pas la méthode `evacuationWarningMessage`.
- R10. Non : `ReferenceError: Cannot access … before initialization`.
- R11. Une valeur unique, utilisable comme nom de propriété.
- R12. Le nom du getter est la valeur du symbole : c'est un nom calculé.
- R13. `'number'`.
- R14. La classe elle-même.
