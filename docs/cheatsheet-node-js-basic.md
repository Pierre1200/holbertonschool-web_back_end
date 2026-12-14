# NodeJS Basics — fiche

Une section par notion du projet : ce que c'est, la syntaxe tirée des
tâches, quand s'en servir, et les questions qu'on peut te poser.

## Commandes

Depuis `Node_JS_basic/`.

| But | Commande |
| --- | --- |
| Passer sur Node 20 (à chaque nouveau terminal) | `nvm use` |
| Installer les dépendances | `npm install` |
| Lancer le test d'une tâche | `node 0-main.js` |
| Contrôler une tâche avec ESLint | `npm run lint 0-console.js` |

## 1. Modules et sortie standard — tâche 0

**En bref.** Node.js exécute du JavaScript hors du navigateur. Chaque
fichier est un module : son contenu reste privé tant qu'il n'est pas
exporté. `console.log` écrit sur la sortie standard (STDOUT).

```js
function displayMessage(message) {
  console.log(message);           // écrit dans STDOUT, avec un retour à la ligne
}

module.exports = displayMessage;  // exporte la fonction elle-même
```

```js
const displayMessage = require('./0-console');  // charge le module

displayMessage('Hello NodeJS!');                // Hello NodeJS!
```

**Quand s'en servir.** Dès qu'un fichier doit utiliser une fonction écrite
dans un autre.

**Questions possibles**

- *Quelle différence entre `require` et `import` ?* `require` vient de
  CommonJS, le format d'origine de Node ; `import` vient d'ES6, la norme
  du langage.
- *Quelle différence entre `console.log` et `process.stdout.write` ?* Les
  deux écrivent dans STDOUT ; seul `console.log` ajoute un retour à la ligne.
- *Pourquoi pas de parenthèses dans `module.exports = displayMessage` ?* On
  exporte la fonction, pas le résultat de son appel.

## Glossaire

- **CommonJS** : système de modules d'origine de Node (`require`, `module.exports`).
- **Module** : fichier dont le contenu est privé tant qu'il n'est pas exporté.
- **Node.js** : programme qui exécute du JavaScript hors du navigateur.
- **STDOUT** : sortie standard, canal où un programme écrit ses résultats.
