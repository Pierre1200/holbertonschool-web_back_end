# ES6 Promises

Les promesses d'ECMAScript 2015 (ES6) en JavaScript : création d'une
promesse, enchaînement par `then`, `catch` et `finally`, méthodes de l'objet
`Promise`, gestion des erreurs par `throw` et `try`, fonctions `async` et
opérateur `await`.

## Contraintes

- Node 20.x et npm 9.x sur Ubuntu 20.04 LTS côté correction.
- Extension `.js`.
- Code analysé par ESLint (configuration `.eslintrc.js` fournie par l'énoncé).
- Tests exécutés par Jest.
- Toutes les fonctions sont exportées.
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
cd ES6_promise && nvm use && npm install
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
`utils.js`, fourni lui aussi par l'énoncé, est versionné : il simule l'API
que les tâches importent.

## Vérifier le code

```bash
npm run lint 0-promise.js
```

C'est le contrôle à utiliser : ESLint sur le ou les fichiers de tâches, nommés
explicitement.

`npm run full-test`, fourni par l'énoncé, lance `eslint [0-9]*.js && jest`. Ce
motif attrape aussi les `N-main.js` de l'énoncé, qu'ESLint refuse — leur
`import "./0-promise.js"` viole la règle `import/extensions`
d'`airbnb-base`. La commande échoue donc tant qu'un fichier de test de
l'énoncé est présent dans le dossier, sans que les tâches soient en cause.

## Tâches

| Fichier | Objet |
| --- | --- |
| `0-promise.js` | Création d'une promesse avec `new Promise` |
| `1-promise.js` | Promesse tenue par `resolve` ou rompue par `reject` selon un booléen |
| `2-then.js` | Enchaînement de `then`, `catch` et `finally` sur une promesse reçue |
| `3-all.js` | `Promise.all` : attente groupée de plusieurs promesses |
| `4-user-promise.js` | `Promise.resolve` : promesse déjà tenue |
| `5-photo-reject.js` | `Promise.reject` : promesse déjà rompue |
| `6-final-user.js` | `Promise.allSettled` : bilan de promesses tenues ou rompues |
| `7-load_balancer.js` | `Promise.race` : la première promesse réglée l'emporte |
| `8-try.js` | `throw` : lever une erreur sur une division par zéro |
| `9-try.js` | `try`, `catch` et `finally` : attraper une erreur levée |
