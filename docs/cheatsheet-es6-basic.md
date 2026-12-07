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

## Glossaire

| Terme | Définition |
| --- | --- |
| Babel | Transpileur : traduit du JavaScript récent en JavaScript plus ancien |
| ECMAScript | Norme du langage dont JavaScript est l'implémentation |
| ES6 | Sixième édition de la norme, ou ES2015 |
| ESLint | Analyseur statique : signale les écarts aux règles de style et d'erreur |
| Hoisting | Remontée d'une déclaration en tête de portée ; `var` vaut alors `undefined`, `let` et `const` sont remontés mais illisibles jusqu'à leur ligne |
| Jest | Cadre de test JavaScript |
| Liaison | Association entre un nom et sa valeur ; ce que `const` fige |
| Module ES | Format `import` / `export` d'ES6, à distinguer du `require` de Node |
| npm | Gestionnaire de paquets de Node |
| nvm | Gestionnaire de versions de Node : plusieurs versions cohabitent |
| Portée de bloc | Visibilité limitée au `{ … }` courant |
| Transpileur | Traducteur d'un langage vers le même langage, version différente |
