# ES6 classes

Les classes d'ECMAScript 2015 (ES6) en JavaScript : définition d'une classe,
méthodes, accesseurs, méthodes statiques, héritage, et métaprogrammation par
les symboles.

## Contraintes

- Node 20.x et npm 9.x sur Ubuntu 20.04 LTS côté correction.
- Extension `.js`.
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

La configuration ESLint de ce projet désactive deux règles de plus que celle
d'`ES6_basic` : `max-classes-per-file`, car plusieurs tâches déclarent deux
classes dans un fichier, et `no-underscore-dangle`, car les énoncés imposent
des attributs préfixés par un tiret bas.

## Installation

Prérequis : `nvm` (gestionnaire de versions de Node).

```bash
cd ES6_classes && nvm use && npm install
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
npm run lint 0-classroom.js
```

C'est le contrôle à utiliser : ESLint sur le ou les fichiers de tâches, nommés
explicitement.

`npm run full-test`, fourni par l'énoncé, lance `eslint [0-9]*.js && jest`. Ce
motif attrape aussi les `N-main.js` de l'énoncé, qu'ESLint refuse — leur
`import './0-classroom.js'` viole la règle `import/extensions`
d'`airbnb-base`. La commande échoue donc tant qu'un fichier de test de
l'énoncé est présent dans le dossier, sans que les tâches soient en cause.

## Tâches

| Fichier | Objet |
| --- | --- |
| `0-classroom.js` | Définition d'une classe et affectation dans le constructeur |
| `1-make_classrooms.js` | Import d'une classe et fabrication de trois instances |
| `2-hbtn_course.js` | Accesseurs `get` et `set`, validation du type des attributs |
| `3-currency.js` | Méthode d'instance : texte au format `nom (code)` |
| `4-pricing.js` | Objet contenant un autre objet, méthode statique de conversion |
| `5-building.js` | Classe abstraite : méthode imposée aux classes filles |
| `6-sky_high.js` | Héritage : `extends`, `super` et redéfinition d'une méthode |
| `7-airport.js` | Symbole `Symbol.toStringTag` : description par défaut d'un objet |
| `8-hbtn_class.js` | Symbole `Symbol.toPrimitive` : conversion d'un objet en nombre ou en chaîne |
| `9-hoisting.js` | Correction de code : classes utilisées avant leur déclaration |
| `10-car.js` | Symbole `Symbol.species` : classe utilisée pour fabriquer un clone |
