# NodeJS Basics

Les bases de Node.js : exécuter du JavaScript hors du navigateur, utiliser
les modules, lire des fichiers, accéder aux arguments et à l'environnement
avec `process`, puis créer un petit serveur HTTP avec Node et avec Express.

## Contraintes

- Node 20.x sur Ubuntu 20.04 LTS côté correction.
- Extension `.js`.
- Code analysé par ESLint (configuration `.eslintrc.js` fournie par l'énoncé).
- Toutes les fonctions et classes sont exportées avec
  `module.exports = myFunction;`.
- Chaque fichier se termine par un saut de ligne.
- `package.json`, `babel.config.js`, `.eslintrc.js` et `database.csv` sont
  versionnés.

## Pile technique

| Élément | Version | Rôle |
| --- | --- | --- |
| Node.js | 20.15.1 (par `nvm`, voir `.nvmrc`) | Exécution du JavaScript |
| npm | 10.7.0 | Installation des dépendances, lancement des commandes |
| Express | 4 | Cadre de serveur HTTP |
| Babel | 6 (`babel-cli`, `babel-preset-env`) | Traduction des modules ES en modules Node |
| Mocha, Chai, `chai-http`, Sinon | 6, 4, 4, 7 | Tests, assertions, requêtes HTTP de test, espions |
| Nodemon | 2 | Redémarrage automatique à chaque modification |
| ESLint | 6, configuration `airbnb-base` | Analyse statique du style et des erreurs |

## Installation

Prérequis : `nvm` (gestionnaire de versions de Node).

```bash
cd Node_JS_basic && nvm use && npm ci
```

`nvm use` lit `.nvmrc` et bascule le terminal sur Node 20.15.1. À refaire à
chaque nouveau terminal.

`npm ci` installe exactement les versions de `package-lock.json`. Sur macOS,
une première installation par `npm install` peut oublier une dépendance de
Nodemon (`TypeError: fsevents.watch is not a function`) : relancer `npm ci`.

## Lancer une tâche

Avec le fichier de test fourni par l'énoncé (non versionné) :

```bash
node 0-main.js
```

Lancer le serveur complet (`full_server/`), avec redémarrage automatique à
chaque modification :

```bash
npm run dev
```

## Vérifier le code

```bash
npm run lint 0-console.js
```

Les tests se lancent avec `npm run test`, qui appelle Mocha sur le dossier
`test/`. L'énoncé cite aussi `npm run full-test`, mais son `package.json` ne
définit pas cette commande.

## Tâches

| Fichier | Objet |
| --- | --- |
| `0-console.js` | Affichage d'un message sur la sortie standard |
| `1-stdin.js` | Lecture du nom saisi sur l'entrée standard |
| `2-read_file.js` | Lecture synchrone d'un fichier CSV et comptage par filière |
| `3-read_file_async.js` | Lecture asynchrone du même fichier, avec une promesse |
| `4-http.js` | Serveur HTTP minimal avec le module `http` |
| `5-http.js` | Serveur HTTP à deux adresses, dont la liste des étudiants |
| `6-http_express.js` | Serveur HTTP minimal avec Express |
| `7-http_express.js` | Serveur Express à deux routes, dont la liste des étudiants |
| `full_server/` | Serveur Express organisé en routes, contrôleurs et lecture de la base |
