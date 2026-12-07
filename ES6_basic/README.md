# ES6 basic

Nouveautés d'ECMAScript 2015 (ES6) en JavaScript : déclarations à portée de
bloc, fonctions fléchées, paramètres par défaut, paramètres `rest` et `spread`,
gabarits de chaîne, raccourcis d'écriture des objets, itérateurs et `for…of`.

## Contraintes

- Node 20.x et npm 9.x sur Ubuntu 20.04 LTS côté correction.
- Extension `.js`.
- Toutes les fonctions sont exportées.
- Code analysé par ESLint (configuration `.eslintrc.js` fournie par l'énoncé).
- Tests exécutés par Jest.
- Chaque fichier se termine par un saut de ligne.

## Pile technique

| Élément | Version | Rôle |
| --- | --- | --- |
| Node.js | 20.15.1 (par `nvm`, voir `.nvmrc`) | Exécution du JavaScript |
| npm | 10.7.0 | Installation des dépendances, lancement des commandes |
| Babel | 7 (`@babel/core`, `@babel/preset-env`, `@babel/node`) | Traduction des modules ES en modules Node |
| Jest | 24 | Cadre de test |
| ESLint | 6, configuration `airbnb-base` | Analyse statique du style et des erreurs |

## Installation

Prérequis : `nvm` (gestionnaire de versions de Node).

```bash
cd ES6_basic && nvm use && npm install
```

`nvm use` lit `.nvmrc` et bascule le terminal sur Node 20.15.1, la version du
correcteur. À refaire à chaque nouveau terminal.

## Lancer une tâche

Avec le fichier de test fourni par l'énoncé :

```bash
npm run dev 0-main.js
```

`npm run dev` appelle `npx babel-node`, qui exécute le fichier après l'avoir
fait passer par Babel : sans cela Node refuserait les `import`.

Les fichiers `N-main.js` ne sont pas versionnés : ils viennent de l'énoncé.

## Vérifier le code

```bash
npm run lint 0-constants.js
```

C'est le contrôle à utiliser : ESLint sur le ou les fichiers de tâches, nommés
explicitement.

`npm run full-test`, fourni par l'énoncé, lance `eslint [0-9]*.js && jest`. Ce
motif attrape aussi les `N-main.js` de l'énoncé, qu'ESLint refuse — leur
`import './0-constants.js'` viole la règle `import/extensions` d'`airbnb-base`.
La commande échoue donc tant qu'un fichier de test de l'énoncé est présent dans
le dossier, sans que les tâches soient en cause.

`npm test` (Jest) sort en erreur « No tests found » tant qu'aucune tâche ne
fournit de fichier `*.test.js`.

## Tâches

| Fichier | Objet |
| --- | --- |
| `0-constants.js` | Déclarations `const` et `let` à la place de `var` |
| `1-block-scoped.js` | Portée de bloc : des déclarations internes qui n'écrasent plus celles de la fonction |
| `2-arrow.js` | Fonction fléchée : conservation du `this` de la fonction englobante |
| `3-default-parameter.js` | Valeurs par défaut des paramètres |
| `4-rest-parameter.js` | Paramètre du reste : nombre d'arguments reçus |
| `5-spread-operator.js` | Syntaxe de décomposition : fusion de deux tableaux et d'une chaîne |
| `6-string-interpolation.js` | Gabarit de chaîne : insertion de variables dans un texte |
| `7-getBudgetObject.js` | Objet : raccourci d'écriture des propriétés |
| `8-getBudgetCurrentYear.js` | Objet : clés calculées à partir de l'année en cours |
| `9-getFullBudget.js` | Objet : écriture raccourcie des méthodes |
| `10-loops.js` | Boucle `for…of` : préfixe ajouté à chaque valeur d'un tableau |
| `11-createEmployeesObject.js` | Objet des employés d'un service, dont le nom sert de clé |
| `12-createReportObject.js` | Rapport : employés par service et méthode qui compte les services |
