# Fiche — ES6 basic

JavaScript, nouveautés d'ECMAScript 2015. Dossier `ES6_basic/`.

## Commandes d'usage

| Commande | Effet |
| --- | --- |
| `nvm use` | Bascule le terminal sur la version de `.nvmrc` (Node 20.15.1) |
| `npm install` | Installe les dépendances de `package.json` dans `node_modules/` |
| `npm run dev <fichier>` | Exécute un fichier via Babel (`npx babel-node`) |
| `npm run lint <fichier>` | Analyse un fichier avec ESLint |
| `npm test` | Exécute les tests Jest ; échoue tant qu'aucune tâche n'en fournit |
| `npm run full-test` | `eslint [0-9]*.js && jest` ; le motif attrape les `N-main.js` de l'énoncé, qu'ESLint refuse |

## Déclarations : `const` et `let`

**En bref.** ES6 remplace `var` par deux déclarations à portée de bloc.
`const` interdit de réaffecter le nom, `let` l'autorise. La règle de style
`airbnb-base` est `const` par défaut, `let` seulement si la valeur change ;
`var` est refusé par la règle `no-var`.

```js
const task = 'I prefer const when I can.'; // affecté une fois, jamais réaffecté
let combination = 'But sometimes let';      // réaffecté juste après
combination += getLast();                   // d'où let et non const
```

```js
const list = [1, 2];  // le nom est figé
list.push(3);         // le contenu, non : accepté
list = [4];           // TypeError: Assignment to constant variable
```

**Quand s'en servir.** Toujours `const` à la première écriture ; passer à
`let` au moment où le code réaffecte la variable. `var` ne sert plus.

**Questions d'entretien.**

- *`const` rend-il la valeur immuable ?* Non, seulement la liaison : le nom ne
  peut plus pointer ailleurs, mais un objet ou un tableau reste modifiable.
- *Quelle portée pour `var` ?* La fonction entière, et la déclaration est
  remontée en tête de fonction (*hoisting*) avec la valeur `undefined`. `let`
  et `const` s'arrêtent au bloc `{ … }` et lèvent une erreur si on les lit
  avant leur déclaration.
- *Pourquoi préférer `const` ?* La déclaration dit au lecteur que la valeur ne
  bougera plus, et le moteur comme le linter peuvent le vérifier.

## Portée de bloc et masquage

**En bref.** `var` a une portée de fonction : une seconde déclaration dans un
`if` désigne la même variable et écrase sa valeur. `let` et `const` s'arrêtent
aux accolades : une déclaration interne crée une variable distincte qui
**masque** (*shadowing*) celle du dessus, sans y toucher.

```js
function withVar(flag) {
  var task = false;        // une seule variable pour toute la fonction
  if (flag) {
    var task = true;       // même variable : écrasée
  }
  return task;             // true quand flag vaut true
}

function withConst(flag) {
  const task = false;      // variable de la fonction
  if (flag) {
    const task = true;     // autre variable, vivante dans le bloc seulement
  }
  return task;             // toujours false
}
```

**Quand s'en servir.** Déclarer au plus près de l'usage, dans le bloc qui en a
besoin. Le masquage volontaire reste rare : deux variables du même nom dans une
même fonction se lisent mal.

**Questions d'entretien.**

- *Que change le passage de `var` à `const` dans un `if` ?* La déclaration
  interne cesse de désigner la variable extérieure : elle en crée une nouvelle,
  détruite à la sortie du bloc.
- *Le masquage est-il une erreur ?* Non, c'est le comportement normal des
  portées imbriquées. La règle ESLint `no-shadow` le signale quand même, d'où
  son `'no-shadow': 'off'` dans la configuration de ce projet.
- *Un bloc, c'est quoi exactement ?* Toute paire d'accolades : corps de `if`,
  de boucle, de `try`, ou accolades posées seules.

## Fonctions fléchées

**En bref.** Écriture courte d'une fonction anonyme : `(paramètres) => corps`.
Elle n'a pas de `this` propre : elle garde celui du code où elle est écrite.

```js
this.addNeighborhood = (newNeighborhood) => { // paramètre, flèche, corps
  this.sanFranciscoNeighborhoods.push(newNeighborhood); // this de l'extérieur
  return this.sanFranciscoNeighborhoods; // return obligatoire avec des accolades
};

const double = (x) => x * 2; // sans accolades : le résultat est renvoyé
```

**Quand s'en servir.** Pour une fonction passée en argument ou imbriquée dans
une autre. Pas pour un constructeur, appelé avec `new`.

**Questions d'entretien.**

- *Pourquoi `self = this` disparaît-il ?* Il servait à mémoriser le `this`
  extérieur ; la fonction fléchée le garde d'elle-même.
- *Peut-on appeler une fonction fléchée avec `new` ?* Non :
  `TypeError: F is not a constructor`.
- *Quand le `return` est-il facultatif ?* Quand le corps est une seule
  expression, sans accolades.

## Paramètres par défaut

**En bref.** Une valeur écrite après `=` dans la liste des paramètres. Elle
sert quand l'argument est absent ou vaut `undefined`.

```js
// expansion1989 vaut 89 et expansion2019 vaut 19 s'ils ne sont pas fournis
function getSumOfHoods(initialNumber, expansion1989 = 89, expansion2019 = 19) {
  return initialNumber + expansion1989 + expansion2019;
}

getSumOfHoods(34);               // 34 + 89 + 19 = 142
getSumOfHoods(34, 3);            // 34 + 3 + 19 = 56
getSumOfHoods(34, undefined, 4); // 34 + 89 + 4 = 127
```

**Quand s'en servir.** Pour un argument facultatif. Le placer en fin de liste,
pour pouvoir l'omettre à l'appel.

**Questions d'entretien.**

- *`null` déclenche-t-il la valeur par défaut ?* Non, seul `undefined` le fait,
  que l'argument soit absent ou passé explicitement.
- *Et `0` ?* Non plus : c'est une valeur comme une autre.
- *Comment sauter un paramètre du milieu ?* En passant `undefined` à sa place.

## Paramètre du reste (*rest*)

**En bref.** `...nom`, en dernier dans la liste des paramètres, rassemble tous
les arguments restants dans un tableau.

```js
function returnHowManyArguments(...args) { // args : tableau des arguments
  return args.length;                      // nombre d'éléments du tableau
}

returnHowManyArguments('one', 'two', 3); // 3
returnHowManyArguments();                // 0 : args est un tableau vide
```

**Quand s'en servir.** Quand le nombre d'arguments n'est pas connu d'avance.

**Questions d'entretien.**

- *Où placer le paramètre du reste ?* En dernier, sinon `SyntaxError: Rest
  parameter must be last formal parameter`.
- *Que vaut-il sans argument ?* Un tableau vide, jamais `undefined`.
- *Quelle différence avec `arguments` ?* `arguments` n'est pas un vrai tableau
  et n'existe pas dans une fonction fléchée.

## Décomposition (*spread*)

**En bref.** `...valeur`, dans un tableau ou dans un appel de fonction, étale
les éléments un par un. C'est l'inverse du paramètre du reste.

```js
function concatArrays(array1, array2, string) {
  return [...array1, ...array2, ...string]; // un seul tableau, tout à plat
}

concatArrays(['a', 'b'], ['c'], 'Hi'); // ['a', 'b', 'c', 'H', 'i']
const copy = [...array1];              // copie : array1 reste intact
Math.max(...[3, 9, 4]);                // 9 : équivaut à Math.max(3, 9, 4)
```

**Quand s'en servir.** Pour fusionner ou copier des tableaux, ou passer un
tableau à une fonction qui attend des arguments séparés.

**Questions d'entretien.**

- *Quelle différence entre rest et spread ?* Rest rassemble des arguments dans
  un tableau (définition de fonction) ; spread étale un tableau (utilisation).
- *Pourquoi une chaîne se décompose-t-elle en lettres ?* Elle est itérable :
  on peut la parcourir caractère par caractère.
- *Les tableaux de départ sont-ils modifiés ?* Non, un nouveau est créé.

## Gabarits de chaîne

**En bref.** Une chaîne entre accents graves, où `${…}` insère la valeur d'une
variable ou d'un calcul. Remplace les `+` entre morceaux de texte.

```js
const year = 2017;
const budget = { income: '$119,868' };

`As of ${year}, income of ${budget.income}.` // variable, propriété d'objet
`Total : ${1 + 2}`                           // calcul : 'Total : 3'
```

**Quand s'en servir.** Dès qu'un texte contient une variable. Sans variable,
garder les apostrophes.

**Questions d'entretien.**

- *Que se passe-t-il avec des apostrophes ?* `'${year}'` reste écrit tel quel :
  seuls les accents graves déclenchent l'insertion.
- *Que fait un retour à la ligne dans le gabarit ?* Il se retrouve dans le
  texte produit.
- *Que peut-on mettre dans `${…}` ?* Toute expression : variable, propriété,
  calcul, appel de fonction.

## Objets : raccourcis d'écriture

**En bref.** Quand une propriété porte le même nom que la variable qui lui
donne sa valeur, le nom s'écrit une seule fois.

```js
const budget = {
  income,     // équivaut à income: income
  gdp,        // équivaut à gdp: gdp
  total: gdp, // noms différents : écriture complète
};
```

**Quand s'en servir.** Dès que la clé et la variable ont le même nom ; ESLint
l'impose avec la règle `object-shorthand`.

**Questions d'entretien.**

- *Le raccourci change-t-il l'objet obtenu ?* Non, seulement son écriture.
- *Que se passe-t-il si la variable n'existe pas ?* `ReferenceError` : le
  raccourci lit la variable de ce nom.

## Objets : clés calculées

**En bref.** Entre crochets, la clé d'une propriété est le résultat d'un
calcul. L'objet se crée en une fois, sans partir d'un objet vide.

```js
const budget = {
  [`income-${getCurrentYear()}`]: income, // clé 'income-2026' en 2026
  [`gdp-${getCurrentYear()}`]: gdp,       // clé 'gdp-2026'
};

const department = {
  [departmentName]: employees, // clé : la valeur de departmentName
};
```

**Quand s'en servir.** Quand le nom de la clé n'est connu qu'à l'exécution.

**Questions d'entretien.**

- *Quelle différence entre `{ key: 1 }` et `{ [key]: 1 }` ?* La première clé
  s'appelle `key` ; la seconde porte la valeur de la variable `key`.
- *Comment lire une clé qui contient un tiret ?* Avec des crochets :
  `budget['income-2026']`.

## Objets : méthodes

**En bref.** Une méthode est une fonction rangée dans un objet. ES6 l'écrit
sans `: function`.

```js
const fullBudget = {
  ...budget,                   // copie les propriétés de l'objet budget
  getIncomeInDollars(income) { // au lieu de getIncomeInDollars: function (income)
    return `$${income}`;       // le premier $ est un symbole dollar
  },
};

fullBudget.getIncomeInDollars(20); // '$20'
```

**Quand s'en servir.** Pour toute fonction définie dans un objet ; ESLint
l'impose avec la règle `object-shorthand`.

**Questions d'entretien.**

- *Quelle différence entre fonction et méthode ?* Une méthode est une fonction
  qui appartient à un objet : on l'appelle avec `objet.methode()`.
- *Pourquoi pas une fonction fléchée ?* Elle n'a pas de `this` propre : elle ne
  peut pas s'en servir pour lire les autres propriétés de l'objet.

## Compter les clés d'un objet

**En bref.** Un objet n'a pas de `.length`. `Object.keys` renvoie le tableau de
ses clés, dont on lit la longueur.

```js
const employees = { engineering: ['Bob', 'Jane'], marketing: ['Sylvie'] };

Object.keys(employees);        // ['engineering', 'marketing']
Object.keys(employees).length; // 2
```

**Quand s'en servir.** Pour compter ou parcourir les propriétés d'un objet.

**Questions d'entretien.**

- *Que vaut `employees.length` ?* `undefined` : aucune propriété de l'objet ne
  porte ce nom.
- *Comment parcourir un objet avec `for…of` ?* En parcourant le tableau
  `Object.keys(objet)`, qui est itérable.

## Boucle `for…of`

**En bref.** Parcourt les **valeurs** d'un itérable, une par tour. `for…in`
parcourt les **clés** : sur un tableau, les indices.

```js
const newArray = [];                   // tableau résultat, vide au départ

for (const value of array) {           // value : un élément à chaque tour
  newArray.push(appendString + value); // ajout à la fin du résultat
}
```

**Quand s'en servir.** Pour parcourir un tableau ou une chaîne quand on a
besoin des valeurs.

**Questions d'entretien.**

- *Quelle différence entre `for…in` et `for…of` ?* Sur `['a', 'b']`, `in` donne
  `'0'` et `'1'`, `of` donne `'a'` et `'b'`.
- *Pourquoi `const` dans la boucle ?* Chaque tour crée une nouvelle variable,
  jamais réaffectée pendant ce tour.
- *Peut-on parcourir un objet simple avec `for…of` ?* Non, il n'est pas
  itérable : `TypeError`.

## Glossaire

| Terme | Définition |
| --- | --- |
| Argument | Valeur donnée à une fonction au moment de l'appel |
| Babel | Transpileur : traduit du JavaScript récent en JavaScript plus ancien |
| Clé | Nom d'une propriété dans un objet |
| Clé calculée | Clé écrite entre crochets, obtenue par un calcul |
| Décomposition | `...valeur` : étale les éléments un par un (*spread*) |
| ECMAScript | Norme du langage dont JavaScript est l'implémentation |
| ES6 | Sixième édition de la norme, ou ES2015 |
| ESLint | Analyseur statique : signale les écarts aux règles de style et d'erreur |
| Fonction anonyme | Fonction sans nom, rangée dans une variable ou une propriété |
| Fonction fléchée | Fonction écrite avec `=>`, sans `this` propre |
| Gabarit de chaîne | Texte entre accents graves, avec insertions `${…}` (*template literal*) |
| Hoisting | Remontée d'une déclaration en tête de portée ; `var` vaut alors `undefined`, `let` et `const` sont remontés mais illisibles jusqu'à leur ligne |
| Indice | Position d'un élément dans un tableau, à partir de 0 |
| Interpolation | Remplacement de `${…}` par sa valeur dans un texte |
| Itérable | Valeur que l'on peut parcourir élément par élément : tableau, chaîne |
| Jest | Cadre de test JavaScript |
| Liaison | Association entre un nom et sa valeur ; ce que `const` fige |
| Méthode | Fonction rangée dans un objet, appelée avec `objet.methode()` |
| Module ES | Format `import` / `export` d'ES6, à distinguer du `require` de Node |
| npm | Gestionnaire de paquets de Node |
| nvm | Gestionnaire de versions de Node : plusieurs versions cohabitent |
| Objet | Ensemble de propriétés, chacune associant une clé à une valeur |
| Paramètre | Nom prévu dans la définition d'une fonction pour recevoir un argument |
| Paramètre du reste | `...nom` : rassemble les arguments restants dans un tableau (*rest*) |
| Portée de bloc | Visibilité limitée au `{ … }` courant |
| Shadowing | Masquage : une déclaration interne cache une variable de même nom déclarée plus haut |
| `this` | Objet sur lequel travaille la fonction en cours |
| Transpileur | Traducteur d'un langage vers le même langage, version différente |
| `undefined` | Valeur d'une variable ou d'un paramètre qui n'a rien reçu |
