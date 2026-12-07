# ES6 basic — cours

Ce cours reprend les notions du projet ES6 basic dans l'ordre où il faut les
comprendre, avec les exemples des tâches. La fiche
`docs/cheatsheet-es6-basic.md` en est le résumé à garder sous la main.

## Avant de commencer

**Objectifs du projet.** À la fin, tu dois savoir expliquer sans aide :

- ce qu'est ES6 et ce qu'il apporte ;
- la différence entre une constante et une variable ;
- les variables à portée de bloc ;
- les fonctions fléchées et les paramètres par défaut ;
- le paramètre du reste (*rest*) et la décomposition (*spread*) ;
- les gabarits de chaîne ;
- la création d'objets et leurs propriétés en ES6 ;
- les itérateurs et la boucle `for…of`.

**Comment lire ce cours.** Les rappels d'abord, puis les chapitres dans
l'ordre. Chacun se termine par les erreurs fréquentes. Tous les résultats
cités ont été obtenus en exécutant le code avec Node 20.15.1.
L'auto-évaluation, à la fin, sert à vérifier que tout est acquis.

## Rappels — les bases à avoir

### Les types de valeurs

| Type | Exemple | Remarque |
| --- | --- | --- |
| Nombre | `34` | `NaN` (*Not a Number*) signale un calcul impossible |
| Chaîne | `'Hello'` | Un texte, entre apostrophes ou guillemets |
| Booléen | `true`, `false` | Vrai ou faux |
| Tableau | `['a', 'b']` | Suite ordonnée, indices à partir de 0 |
| Objet | `{ income: 400 }` | Propriétés : une clé, une valeur |
| `undefined` | | Rien n'a été donné |
| `null` | | Vide, choisi volontairement |

### Tableaux

- `array[0]` lit le premier élément, `array.length` donne leur nombre.
- `array.push(x)` ajoute `x` à la fin et **modifie** le tableau.

### Objets

- `budget.income` ou `budget['income']` lit une propriété. Une clé absente
  donne `undefined`, sans erreur.
- `budget.income = 500` modifie la propriété, ou la crée.

### Fonctions

```js
function add(a, b) { // a et b sont les paramètres
  return a + b;      // valeur renvoyée
}

add(2, 3);           // 2 et 3 sont les arguments ; résultat : 5
```

Un argument manquant vaut `undefined`, un argument en trop est ignoré. Sans
`return`, la fonction renvoie `undefined`.

### L'opérateur `+`

Entre deux nombres, `+` additionne. Dès qu'une chaîne est présente, il colle
des textes, de gauche à droite : `'Total : ' + 1 + 2` donne `'Total : 12'`.

## Chapitre 1 — ES6 et ses outils

### La norme et le langage

**ECMAScript** est la norme qui décrit le langage ; JavaScript en est la mise
en œuvre, dans les navigateurs et dans **Node**, qui exécute du JavaScript
hors d'un navigateur. **ES6**, ou **ES2015**, est la sixième édition de la
norme, publiée en 2015 : une évolution majeure du langage.

Le projet couvre une partie des nouveautés. ES6 apporte aussi les classes, les
promesses et la déstructuration.

### Les modules

Un **module** est un fichier qui partage une partie de son code. Deux formes
d'export existent :

```js
// 0-constants.js : exports nommés, autant qu'on veut
export function taskFirst() { /* … */ }
export function taskNext() { /* … */ }

// à l'import : accolades, et les mêmes noms
import { taskFirst, taskNext } from './0-constants.js';
```

```js
// 1-block-scoped.js : export par défaut, un seul par fichier
export default function taskBlock(trueOrFalse) { /* … */ }

// à l'import : pas d'accolades, nom libre
import taskBlock from './1-block-scoped.js';
```

### Les outils du projet

| Outil | Rôle |
| --- | --- |
| nvm | Choisit la version de Node, lue dans `.nvmrc` |
| npm | Installe les dépendances et lance les commandes de `package.json` |
| Babel | Traduit le code pour que Node accepte les `import` |
| ESLint | Signale les erreurs et les écarts de style, sans exécuter le code |
| Jest | Exécute les tests du correcteur |

### Erreurs fréquentes

- **Lancer `node 0-main.js`** : `SyntaxError: Cannot use import statement
  outside a module`. Il faut passer par Babel : `npm run dev 0-main.js`.
- **Oublier `nvm use`** dans un nouveau terminal : la commande tourne avec
  une autre version de Node.
- **Mettre des accolades à un import par défaut**, ou les oublier pour un
  export nommé : la fonction importée n'est pas trouvée.

## Chapitre 2 — Constantes, variables et portée

### `const` et `let`

Déclarer une variable, c'est donner un nom à une valeur. `const` interdit de
redonner une valeur à ce nom, `let` l'autorise (tâche 0) :

```js
const task = 'I prefer const when I can.'; // jamais réaffecté

let combination = 'But sometimes let';
combination += getLast(); // réaffecté : const lèverait une erreur
```

`combination += x` est le raccourci de `combination = combination + x`.

La règle est simple : `const` par défaut, `let` quand la valeur doit changer,
`var` jamais.

### `const` fige le nom, pas le contenu

```js
const list = [1];
list.push(2);  // accepté : le contenu change, list vaut [1, 2]
list = [3];    // TypeError: Assignment to constant variable.
```

### La portée

La **portée** est la zone du code où une variable existe. `let` et `const` ont
une portée de **bloc** : ils disparaissent à l'accolade fermante. `var` a une
portée de **fonction** : il ignore les accolades d'un `if` ou d'une boucle.

| Code | Résultat |
| --- | --- |
| `if (true) { var x = 1; }` puis lecture de `x` | `1` |
| `if (true) { let x = 1; }` puis lecture de `x` | `ReferenceError: x is not defined` |

### Le masquage

C'est le sujet de la tâche 1. Avec `const`, la déclaration du `if` crée une
**autre** variable, qui cache la première sans la modifier :

```js
export default function taskBlock(trueOrFalse) {
  const task = false;    // variable de la fonction

  if (trueOrFalse) {
    const task = true;   // autre variable, dans ce bloc seulement
  }

  return task;           // toujours false
}
```

Avec `var`, les deux lignes désigneraient la même variable :
`taskBlock(true)` renverrait `true`.

### Le hoisting

Avant d'exécuter le code, JavaScript repère les déclarations : elles sont
comme remontées en tête de leur portée. C'est le **hoisting**. La lecture
avant la ligne de déclaration donne :

| Déclaration | Lecture trop tôt |
| --- | --- |
| `var x = 1` | `undefined` |
| `let x = 1` ou `const x = 1` | `ReferenceError: Cannot access 'x' before initialization` |
| `function f() { … }` | Utilisable immédiatement |

L'erreur de `let` et `const` est un avantage : elle révèle une faute que `var`
laissait passer.

### Erreurs fréquentes

- **Déclarer `const` sans valeur** : `SyntaxError: Missing initializer in
  const declaration`.
- **Déclarer deux fois le même nom dans un bloc avec `let`** : `SyntaxError:
  Identifier 'x' has already been declared`. `var` l'acceptait en silence.
- **Croire qu'un objet déclaré avec `const` ne peut pas changer** : ses
  propriétés restent modifiables.

## Chapitre 3 — Fonctions fléchées

### L'écriture

```js
const classic = function (x) { return x * 2; };
const arrow = (x) => { return x * 2; };
const short = (x) => x * 2; // sans accolades : le résultat est renvoyé
```

Une fonction fléchée est **anonyme** : on la range dans une variable ou une
propriété, ou on la passe directement à une autre fonction. Par exemple,
`[1, 2, 3].map((x) => x * 2)` donne `[2, 4, 6]`.

### Le mot-clé `this`

`this` désigne l'objet sur lequel travaille la fonction. Dans une `function`
classique, il dépend de la façon dont on l'appelle :

| Appel | Valeur de `this` |
| --- | --- |
| `new F()` | Le nouvel objet |
| `objet.f()` | L'objet placé avant le point |
| `f()` | `undefined` dans un module |

Une fonction fléchée n'a **pas de `this` à elle**. Elle utilise celui du code
où elle est écrite, quelle que soit la façon de l'appeler.

### L'exemple de la tâche 2

Avant ES6, il fallait mémoriser `this` pour s'en servir dans une fonction
interne :

```js
const self = this;
this.addNeighborhood = function add(newNeighborhood) {
  self.sanFranciscoNeighborhoods.push(newNeighborhood);
  return self.sanFranciscoNeighborhoods;
};
```

La fonction fléchée rend `self` inutile :

```js
this.addNeighborhood = (newNeighborhood) => {
  this.sanFranciscoNeighborhoods.push(newNeighborhood);
  return this.sanFranciscoNeighborhoods;
};
```

`getNeighborhoodsList`, elle, reste une `function` : c'est un
**constructeur**, appelé avec `new` pour fabriquer un objet.

### Erreurs fréquentes

- **Oublier `return` avec des accolades** : `(x) => { x * 2; }` renvoie
  `undefined`.
- **Renvoyer un objet sans parenthèses** : `() => { a: 1 }` renvoie
  `undefined`, car les accolades sont lues comme un bloc. Il faut écrire
  `() => ({ a: 1 })`.
- **Utiliser `new`** : `TypeError: F is not a constructor`.
- **L'utiliser comme méthode avec `this`** : `this` n'est pas l'objet, d'où
  `TypeError: Cannot read properties of undefined`.

## Chapitre 4 — Paramètres des fonctions

### Les valeurs par défaut

Une valeur écrite après `=` sert quand l'argument est absent (tâche 3) :

```js
function getSumOfHoods(initialNumber, expansion1989 = 89, expansion2019 = 19) {
  return initialNumber + expansion1989 + expansion2019;
}
```

| Appel | Calcul | Résultat |
| --- | --- | --- |
| `getSumOfHoods(34)` | 34 + 89 + 19 | `142` |
| `getSumOfHoods(34, 3)` | 34 + 3 + 19 | `56` |
| `getSumOfHoods(34, undefined, 4)` | 34 + 89 + 4 | `127` |
| `getSumOfHoods(34, null, 4)` | 34 + 0 + 4 | `38` |
| `getSumOfHoods(34, 0, 0)` | 34 + 0 + 0 | `34` |
| `getSumOfHoods()` | `undefined` + 89 + 19 | `NaN` |

Seul `undefined` déclenche la valeur par défaut. `null` et `0` sont gardés, et
`null` compte pour 0 dans une addition.

### Le paramètre du reste

Trois points devant le dernier paramètre rassemblent les arguments restants
dans un tableau (tâche 4) :

```js
function returnHowManyArguments(...args) {
  return args.length;
}

returnHowManyArguments('one', 'two', 3); // args vaut ['one', 'two', 3] : 3
returnHowManyArguments();                // args vaut [] : 0
```

Il se combine avec des paramètres ordinaires. Avec `(first, ...others)`,
l'appel `f('a', 'b', 'c')` donne `first = 'a'` et `others = ['b', 'c']`.

### Erreurs fréquentes

- **Placer le reste avant un autre paramètre** : `SyntaxError: Rest parameter
  must be last formal parameter`.
- **Passer un tableau en croyant passer ses éléments** :
  `returnHowManyArguments(['a', 'b'])` renvoie `1`, car le tableau est un seul
  argument.
- **Placer un paramètre facultatif en premier** : il faut alors passer
  `undefined` pour l'omettre.

## Chapitre 5 — Décomposition

### Étaler un tableau ou un texte

La décomposition (*spread*) s'écrit aussi avec trois points, mais fait
l'inverse du paramètre du reste : elle **étale** les éléments un par un
(tâche 5).

```js
function concatArrays(array1, array2, string) {
  return [...array1, ...array2, ...string];
}

concatArrays(['a', 'b'], ['c', 'd'], 'Hello');
// ['a', 'b', 'c', 'd', 'H', 'e', 'l', 'l', 'o']
```

Sans les points, `[array1, array2, string]` garderait chaque morceau entier :
`[['a', 'b'], ['c', 'd'], 'Hello']`.

| Syntaxe | Où | Effet |
| --- | --- | --- |
| Rest | Paramètres d'une fonction | Rassemble des valeurs dans un tableau |
| Spread | Tableau, objet ou appel de fonction | Étale les éléments |

### Dans un appel de fonction

`Math.max(...[3, 9])` équivaut à `Math.max(3, 9)` et donne `9`. Sans les
points, `Math.max([3, 9])` donne `NaN`.

### Étaler un objet

`{ ...budget }` copie les propriétés d'un objet dans un autre (tâches 9 et 12).
Cette forme est arrivée après ES6, dans l'édition 2018. Si une clé apparaît
deux fois, la dernière l'emporte : `{ ...{ a: 1, b: 1 }, ...{ b: 2 } }` donne
`{ a: 1, b: 2 }`.

### Copier plutôt que partager

```js
const a = [1];
const b = a;      // même tableau, deux noms
b.push(2);        // a vaut [1, 2]

const c = [...a]; // nouveau tableau
c.push(3);        // a vaut toujours [1, 2]
```

### Erreurs fréquentes

- **Étaler un nombre ou un objet dans un tableau** : `TypeError: n is not
  iterable`.
- **Croire la copie complète** : elle est **superficielle**. Avec
  `a = [[1], [2]]` et `b = [...a]`, l'instruction `b[0].push(9)` modifie aussi
  `a`, car les sous-tableaux restent partagés.

## Chapitre 6 — Gabarits de chaîne

### L'écriture

Un **gabarit de chaîne** (*template literal*) s'écrit entre **accents graves**.
À l'intérieur, `${…}` est remplacé par la valeur de ce qu'il contient : c'est
l'**interpolation** (tâche 6).

```js
const year = 2017;
const budget = { income: '$119,868' };

'As of ' + year + ', income of ' + budget.income + '.' // avant ES6
`As of ${year}, income of ${budget.income}.`           // ES6
```

Les deux lignes donnent `As of 2017, income of $119,868.`

### Ce qu'on peut y mettre

Toute expression : une variable, une propriété, un calcul, un appel de
fonction.

```js
`Total : ${1 + 2}`           // 'Total : 3'
`income-${getCurrentYear()}` // 'income-2026' en 2026
`$${20}`                     // '$20' : le premier $ est un simple symbole
```

### Erreurs fréquentes

- **Utiliser des apostrophes** : le texte garde `${year}` tel quel.
- **Couper le gabarit sur plusieurs lignes** : le retour à la ligne et les
  espaces se retrouvent dans le texte.
- **Insérer un objet** : on obtient `[object Object]`. Il faut insérer une de
  ses propriétés.
- **Laisser les `/` de l'énoncé** : diviser deux textes donne `NaN`.

## Chapitre 7 — Objets

### Le raccourci de propriété

Quand la clé et la variable ont le même nom, on l'écrit une seule fois
(tâche 7) :

```js
function getBudgetObject(income, gdp, capita) {
  const budget = {
    income, // équivaut à income: income
    gdp,
    capita,
  };

  return budget;
}
```

Dans `income: income`, le mot de gauche est la clé, celui de droite la
variable.

### La clé calculée

Entre crochets, la clé est le résultat d'un calcul (tâches 8 et 11) :

```js
const budget = {
  [`income-${getCurrentYear()}`]: income, // clé : 'income-2026' en 2026
};

const department = {
  [departmentName]: employees,            // clé : 'Software', par exemple
};
```

| Écriture, avec `key = 'gdp'` | Objet obtenu |
| --- | --- |
| `{ key: 1 }` | `{ key: 1 }` |
| `{ [key]: 1 }` | `{ gdp: 1 }` |

### La méthode

Une **méthode** est une fonction rangée dans un objet. ES6 retire
`: function` (tâche 9) :

```js
const fullBudget = {
  ...budget,
  getIncomeInDollars(income) { // avant : getIncomeInDollars: function (income)
    return `$${income}`;
  },
};

fullBudget.getIncomeInDollars(20); // '$20'
```

### Compter et parcourir les clés

Un objet n'a pas de `.length`. Trois fonctions le transforment en tableau,
ici avec `employees = { engineering: ['Bob', 'Jane'], marketing: ['Sylvie'] }` :

| Appel | Résultat |
| --- | --- |
| `Object.keys(employees)` | `['engineering', 'marketing']` |
| `Object.values(employees)` | `[['Bob', 'Jane'], ['Sylvie']]` |
| `Object.entries(employees)` | `[['engineering', ['Bob', 'Jane']], ['marketing', ['Sylvie']]]` |

La tâche 12 réunit tout : décomposition, méthode et comptage.

```js
function createReportObject(employeesList) {
  return {
    allEmployees: {
      ...employeesList,                        // copie des services
    },
    getNumberOfDepartments(employeesList) {
      return Object.keys(employeesList).length; // nombre de services
    },
  };
}
```

### Erreurs fréquentes

- **Oublier les crochets d'une clé calculée** :
  `{ departmentName: employees }` crée une clé nommée « departmentName ».
- **Ajouter des crochets autour d'un tableau** :
  `{ [departmentName]: [employees] }` donne un tableau dans un tableau.
- **Utiliser un raccourci sans variable de ce nom** : `ReferenceError`.
- **Lire une clé à tiret avec un point** : `budget.income-2026` est compris
  comme une soustraction. Il faut écrire `budget['income-2026']`.
- **Lire `objet.length`** : `undefined`, sans erreur.

## Chapitre 8 — Itérateurs et boucle `for…of`

### La boucle `for…of`

`for…of` répète un bloc pour chaque **valeur** (tâche 10) :

```js
function appendToEachArrayValue(array, appendString) {
  const newArray = [];                   // tableau résultat

  for (const value of array) {           // un élément par tour
    newArray.push(appendString + value); // texte collé devant la valeur
  }

  return newArray;
}
```

`const` convient : chaque tour crée une nouvelle variable.

### `for…in` ou `for…of`

| Boucle sur `['a', 'b']` | Reçoit | Sert à |
| --- | --- | --- |
| `for…in` | `'0'`, `'1'` | Parcourir les clés d'un objet |
| `for…of` | `'a'`, `'b'` | Parcourir les valeurs d'un itérable |

Pour avoir l'indice et la valeur ensemble :
`for (const [index, value] of array.entries())`.

### Itérable et itérateur

- Un **itérable** est une valeur qu'on peut parcourir : tableau ou chaîne, par
  exemple. Il possède une méthode spéciale, nommée `Symbol.iterator`.
- Un **itérateur** est l'objet que cette méthode renvoie. Il retient où on en
  est ; chaque appel de `next()` donne l'élément suivant.

```js
const iterator = ['a', 'b'][Symbol.iterator]();

iterator.next(); // { value: 'a', done: false }
iterator.next(); // { value: 'b', done: false }
iterator.next(); // { value: undefined, done: true } : terminé
```

`for…of` et la décomposition font ce travail à notre place : ils appellent
`next()` jusqu'à ce que `done` vaille `true`. C'est pourquoi les deux
acceptent les mêmes valeurs.

Un objet simple n'a pas de `Symbol.iterator` : il n'est pas itérable. On
parcourt alors l'un de ses tableaux :

```js
for (const department of Object.keys(employees)) {
  console.log(department); // 'engineering', puis 'marketing'
}
```

### Erreurs fréquentes

- **Parcourir un tableau avec `for…in`** : on reçoit les indices, sous forme
  de texte.
- **Parcourir un objet avec `for…of`** : `TypeError: employees is not
  iterable`.
- **Croire modifier le tableau en réaffectant la variable de boucle** :
  `for (let x of list) { x = 'z'; }` laisse `list` intact.

## Récapitulatif

| Tâche | Notion | À retenir |
| --- | --- | --- |
| 0 | `const` et `let` | `const` par défaut, `let` si la valeur change |
| 1 | Portée de bloc | Une déclaration interne masque, sans écraser |
| 2 | Fonction fléchée | Pas de `this` propre |
| 3 | Paramètre par défaut | Déclenché par `undefined` seulement |
| 4 | Paramètre du reste | Rassemble les arguments dans un tableau |
| 5 | Décomposition | Étale un itérable |
| 6 | Gabarit de chaîne | Accents graves et `${…}` |
| 7 | Raccourci de propriété | `{ income }` au lieu de `{ income: income }` |
| 8 et 11 | Clé calculée | Crochets autour de la clé |
| 9 | Méthode | Sans `: function` |
| 10 | `for…of` | Donne les valeurs, pas les indices |
| 12 | `Object.keys` | Tableau des clés, pour les compter |

## Auto-évaluation

### Questions

- Q1. Qu'est-ce qu'ES6 ?
- Q2. Quelle différence entre `const` et `let` ?
- Q3. Peut-on ajouter un élément à un tableau déclaré avec `const` ?
- Q4. Quelle est la portée de `var`, et celle de `let` ?
- Q5. Que se passe-t-il si on lit une variable `let` avant sa déclaration ?
- Q6. Pourquoi `self = this` devient-il inutile avec une fonction fléchée ?
- Q7. Que renvoie `(x) => { x * 2; }` ?
- Q8. Que vaut `getSumOfHoods(34, null, 4)`, et pourquoi ?
- Q9. Quelle différence entre rest et spread ?
- Q10. Que manque-t-il à `'Bonjour ${name}'` pour afficher le nom ?
- Q11. Quelle différence entre `{ key: 1 }` et `{ [key]: 1 }` ?
- Q12. Comment compter les clés d'un objet ?
- Q13. Que donnent `for…in` et `for…of` sur `['a', 'b']` ?
- Q14. Que renvoie la méthode `next()` d'un itérateur ?

### Réponses

- R1. La sixième édition d'ECMAScript, la norme de JavaScript, publiée en 2015.
- R2. `const` interdit de réaffecter le nom, `let` l'autorise.
- R3. Oui : `const` fige le nom, pas le contenu.
- R4. `var` : toute la fonction. `let` : le bloc entre accolades.
- R5. `ReferenceError: Cannot access 'x' before initialization`.
- R6. Elle n'a pas de `this` propre et garde celui du code qui l'entoure.
- R7. `undefined` : avec des accolades, il faut un `return`.
- R8. `38` : `null` ne déclenche pas la valeur par défaut et compte pour 0.
- R9. Rest rassemble des arguments dans un tableau ; spread étale les éléments.
- R10. Des accents graves à la place des apostrophes.
- R11. La première clé s'appelle `key` ; la seconde porte la valeur de `key`.
- R12. `Object.keys(objet).length`.
- R13. `for…in` : `'0'`, `'1'`. `for…of` : `'a'`, `'b'`.
- R14. Un objet `{ value, done }` : l'élément, et si le parcours est terminé.
