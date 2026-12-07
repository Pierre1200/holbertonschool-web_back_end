# ES6 basic — fiche

Une section par notion du projet : ce que c'est, la syntaxe tirée des
tâches, quand s'en servir, et les questions qu'on peut te poser. Le cours
complet est dans `docs/course-es6-basic.md`.

## Commandes

Depuis `ES6_basic/`, sauf mention contraire.

| But | Commande |
| --- | --- |
| Passer sur Node 20 (à chaque nouveau terminal) | `nvm use` |
| Installer les dépendances | `npm install` |
| Lancer le test d'une tâche | `npm run dev 0-main.js` |
| Contrôler une tâche avec ESLint | `npm run lint 0-constants.js` |
| Régénérer la fiche en PDF (depuis la racine) | `./scripts/build-cheatsheet-pdf.py docs/cheatsheet-es6-basic.md` |

## Vue d'ensemble des tâches

| Tâche | Fichier | Instruction clé |
| --- | --- | --- |
| 0 | `0-constants.js` | `const task = …` et `let combination = …` |
| 1 | `1-block-scoped.js` | `const` dans le `if`, au lieu de `var` |
| 2 | `2-arrow.js` | `(newNeighborhood) => { … }` |
| 3 | `3-default-parameter.js` | `expansion1989 = 89` dans les paramètres |
| 4 | `4-rest-parameter.js` | `(...args)` puis `args.length` |
| 5 | `5-spread-operator.js` | `[...array1, ...array2, ...string]` |
| 6 | `6-string-interpolation.js` | `${year}` entre accents graves |
| 7 | `7-getBudgetObject.js` | `{ income, gdp, capita }` |
| 8 | `8-getBudgetCurrentYear.js` | `[clé calculée]: income` |
| 9 | `9-getFullBudget.js` | `getIncomeInDollars(income) { … }` |
| 10 | `10-loops.js` | `for (const value of array)` |
| 11 | `11-createEmployeesObject.js` | `{ [departmentName]: employees }` |
| 12 | `12-createReportObject.js` | `Object.keys(employeesList).length` |

## Correspondances avant ES6 et ES6

| Besoin | Avant ES6 | ES6 |
| --- | --- | --- |
| Déclarer une variable | `var x = 1` | `const x = 1`, ou `let` si elle change |
| Garder le `this` extérieur | `var self = this` | fonction fléchée |
| Valeur par défaut | `if (x === undefined) { x = 89; }` | `(x = 89)` |
| Nombre d'arguments libre | `arguments` | `(...args)` |
| Fusionner des tableaux | `a.concat(b)` | `[...a, ...b]` |
| Insérer une variable dans un texte | `'As of ' + year` | `As of ${year}` entre accents graves |
| Propriété du même nom | `{ income: income }` | `{ income }` |
| Clé variable | `o[key] = 1` après `o = {}` | `{ [key]: 1 }` |
| Méthode | `{ m: function () { … } }` | `{ m() { … } }` |
| Parcourir des valeurs | `for…in` puis `array[idx]` | `for…of` |

## 1. ES6

**En bref.** ECMAScript est la norme du langage JavaScript. ES6, ou ES2015,
est sa sixième édition, publiée en 2015 : elle apporte la plupart des
écritures de cette fiche.

```js
export default function f() {}  // export par défaut : un seul par fichier
import f from './file.js';      // import sans accolades, nom libre

export function g() {}          // export nommé : autant qu'on veut
import { g } from './file.js';  // import avec accolades, nom imposé
```

**Questions**

- *À quoi sert Babel ici ?* — À traduire les `import` et `export` en `require`,
  que Node comprend sans configuration.
- *Et ESLint ?* — Un linter : il lit le code sans l'exécuter et signale les
  erreurs et les écarts de style.

## 2. `const`, `let` et portée de bloc — tâches 0 et 1

**En bref.** `const` interdit de réaffecter le nom, `let` l'autorise. Les deux
n'existent que dans leur bloc `{ … }`, alors que `var` existe dans toute la
fonction.

```js
const task = 'I prefer const'; // jamais réaffecté
let combination = 'But let';   // réaffecté juste après
combination += ' is okay';     // d'où let

if (trueOrFalse) {
  const task = true;           // autre variable : masque celle du dessus
}                              // détruite ici, la première est intacte
```

**Quand s'en servir.** `const` par défaut, `let` si la valeur change, jamais
`var`.

**Questions**

- *`const` rend-il la valeur immuable ?* — Non : le nom est figé, mais on peut
  modifier le contenu d'un tableau ou d'un objet.
- *Qu'est-ce que le hoisting ?* — La remontée des déclarations en tête de
  portée. Lue trop tôt, `var` vaut `undefined` ; `let` et `const` lèvent
  `ReferenceError`.
- *Pourquoi `var` écrasait-il la valeur à la tâche 1 ?* — Dans le `if`, `var`
  désigne la même variable que dans la fonction.

## 3. Fonctions fléchées — tâche 2

**En bref.** Écriture courte d'une fonction anonyme. Elle n'a pas de `this`
propre : elle garde celui du code qui l'entoure.

```js
this.addNeighborhood = (newNeighborhood) => {           // paramètre, flèche
  this.sanFranciscoNeighborhoods.push(newNeighborhood); // this extérieur
  return this.sanFranciscoNeighborhoods;                // accolades : return
};

const double = (x) => x * 2; // sans accolades : résultat renvoyé
```

**Quand s'en servir.** Pour une fonction passée en argument ou imbriquée. Ni
pour un constructeur, ni pour une méthode qui utilise `this`.

**Questions**

- *Pourquoi `self = this` disparaît-il ?* — La fonction fléchée garde
  d'elle-même le `this` extérieur.
- *Peut-on l'appeler avec `new` ?* — Non : `TypeError: F is not a constructor`.

## 4. Paramètres par défaut et paramètre du reste — tâches 3 et 4

**En bref.** `nom = valeur` sert quand l'argument est absent ou `undefined`.
`...nom`, en dernier, rassemble les arguments restants dans un tableau.

```js
function getSumOfHoods(initialNumber, expansion1989 = 89, expansion2019 = 19) {
  return initialNumber + expansion1989 + expansion2019;
}
getSumOfHoods(34);    // 34 + 89 + 19 = 142
getSumOfHoods(34, 3); // 34 + 3 + 19 = 56

function returnHowManyArguments(...args) { // args : tableau des arguments
  return args.length;
}
```

**Quand s'en servir.** Défaut : argument facultatif. Reste : nombre
d'arguments inconnu.

**Questions**

- *`null` ou `0` déclenchent-ils la valeur par défaut ?* — Non, seul
  `undefined` le fait.
- *Que vaut `args` sans argument ?* — `[]`, un tableau vide.

## 5. Décomposition (*spread*) — tâche 5

**En bref.** `...valeur` étale les éléments un par un. C'est l'inverse du
paramètre du reste.

```js
[...array1, ...array2, ...string] // un seul tableau, le texte lettre par lettre
const copy = [...array1];         // copie : array1 reste intact
const full = { ...budget, year }; // copie les propriétés d'un objet
```

**Quand s'en servir.** Pour fusionner ou copier des tableaux et des objets.

**Questions**

- *Quelle différence entre rest et spread ?* — Rest rassemble, dans les
  paramètres d'une fonction ; spread étale, dans un tableau, un objet ou un
  appel.
- *Pourquoi un texte s'étale-t-il en lettres ?* — Il est itérable.

## 6. Gabarits de chaîne — tâche 6

**En bref.** Un texte entre accents graves, où `${…}` insère une valeur.

```js
`As of ${year}, income of ${budget.income}.` // variable, propriété d'objet
`$${income}`                                 // premier $ : symbole dollar
```

**Quand s'en servir.** Dès qu'un texte contient une variable.

**Questions**

- *Et avec des apostrophes ?* — `${year}` reste écrit tel quel.
- *Et un retour à la ligne dans le gabarit ?* — Il apparaît dans le texte.

## 7. Objets — tâches 7, 8, 9, 11 et 12

**En bref.** ES6 raccourcit l'écriture des objets : propriété du même nom que
sa variable, clé calculée entre crochets, méthode sans `: function`.

```js
const budget = {
  income,                                 // équivaut à income: income
  [`gdp-${getCurrentYear()}`]: gdp,       // clé calculée : 'gdp-2026' en 2026
  getIncomeInDollars(income) {            // méthode
    return `$${income}`;
  },
};

Object.keys(employees).length; // nombre de clés : un objet n'a pas de length
```

**Quand s'en servir.** Toujours ; ESLint l'impose avec `object-shorthand`.

**Questions**

- *Quelle différence entre `{ key: 1 }` et `{ [key]: 1 }` ?* — La première clé
  s'appelle `key` ; la seconde porte la valeur de la variable `key`.
- *Comment lire une clé qui contient un tiret ?* — `budget['gdp-2026']`.
- *Qu'est-ce qu'une méthode ?* — Une fonction rangée dans un objet, appelée
  avec `objet.methode()`.

## 8. Itérables et `for…of` — tâche 10

**En bref.** Un itérable se parcourt élément par élément : tableau, texte.
`for…of` en donne les valeurs ; `for…in` donne les clés.

```js
const newArray = [];                   // tableau résultat
for (const value of array) {           // un élément par tour
  newArray.push(appendString + value); // ajout à la fin
}
```

**Quand s'en servir.** Pour parcourir les valeurs d'un tableau ou d'un texte.

**Questions**

- *Que donnent `in` et `of` sur `['a', 'b']` ?* — `in` : `'0'`, `'1'` ; `of` :
  `'a'`, `'b'`.
- *Qu'est-ce qu'un itérateur ?* — L'objet qui avance dans l'itérable : chaque
  appel de `next()` renvoie `{ value, done }`.
- *Peut-on parcourir un objet simple avec `for…of` ?* — Non, il n'est pas
  itérable. On parcourt `Object.keys(objet)`.

## Glossaire

| Terme | Définition |
| --- | --- |
| Argument | Valeur donnée à une fonction au moment de l'appel |
| Babel | Transpileur : traduit du JavaScript récent en JavaScript plus ancien |
| Clé | Nom d'une propriété dans un objet |
| Clé calculée | Clé écrite entre crochets, obtenue par un calcul |
| Constructeur | Fonction appelée avec `new` pour fabriquer un objet |
| Décomposition | `...valeur` : étale les éléments un par un (*spread*) |
| ECMAScript | Norme du langage JavaScript |
| ES6 | Sixième édition de la norme, ou ES2015 |
| ESLint | Linter : signale les erreurs et les écarts de style sans exécuter le code |
| Fonction anonyme | Fonction sans nom, rangée dans une variable ou une propriété |
| Fonction fléchée | Fonction écrite avec `=>`, sans `this` propre |
| Gabarit de chaîne | Texte entre accents graves, avec insertions `${…}` (*template literal*) |
| Hoisting | Remontée des déclarations en tête de portée |
| Indice | Position d'un élément dans un tableau, à partir de 0 |
| Interpolation | Remplacement de `${…}` par sa valeur dans un texte |
| Itérable | Valeur que l'on peut parcourir élément par élément |
| Itérateur | Objet qui avance dans un itérable, avec `next()` |
| Masquage | Variable interne qui cache une variable de même nom (*shadowing*) |
| Méthode | Fonction rangée dans un objet |
| Module ES | Fichier qui partage son code avec `import` et `export` |
| npm | Gestionnaire de paquets de Node |
| nvm | Gestionnaire de versions de Node |
| Objet | Ensemble de propriétés, chacune associant une clé à une valeur |
| Paramètre | Nom prévu dans une fonction pour recevoir un argument |
| Paramètre du reste | `...nom` : rassemble les arguments restants dans un tableau (*rest*) |
| Portée | Zone du code où une variable existe |
| `this` | Objet sur lequel travaille la fonction en cours |
| `undefined` | Valeur d'une variable ou d'un paramètre qui n'a rien reçu |
