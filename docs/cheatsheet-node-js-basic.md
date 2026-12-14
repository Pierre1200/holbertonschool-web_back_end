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

## 2. Entrée standard et événements — tâche 1

**En bref.** `process` représente le programme en cours d'exécution.
`process.stdin` reçoit les données (clavier ou tuyau) et prévient par des
événements : `data` quand elles arrivent, `end` quand l'entrée se ferme.

```js
process.stdout.write('What is your name?\n');    // \n : write n'ajoute rien

process.stdin.on('data', (data) => {             // à chaque saisie
  process.stdout.write(`Your name is: ${data}`); // data contient déjà le \n
});

process.stdin.on('end', () => {                  // entrée fermée
  process.stdout.write('Closing\n');
});
```

**Quand s'en servir.** Pour un programme en ligne de commande qui lit une
saisie ou le résultat d'une autre commande (`echo "John" | node 1-stdin.js`).

**Questions possibles**

- *Pourquoi des événements plutôt qu'une lecture directe ?* Node ne se
  bloque pas en attendant la saisie : il exécute la fonction de rappel quand
  les données arrivent.
- *Quelle différence entre Ctrl+D et Ctrl+C ?* Ctrl+D ferme l'entrée et
  déclenche `end` ; Ctrl+C interrompt le programme, sans `end`.
- *Que contient `data` ?* Un Buffer, une suite d'octets que `${data}`
  convertit en texte.

## Glossaire

- **Buffer** : suite d'octets bruts, à convertir en texte.
- **Callback** : fonction de rappel, exécutée quand un événement survient.
- **CommonJS** : système de modules d'origine de Node (`require`, `module.exports`).
- **Événement** : signal émis par Node, écouté avec `.on(nom, fonction)`.
- **Module** : fichier dont le contenu est privé tant qu'il n'est pas exporté.
- **Node.js** : programme qui exécute du JavaScript hors du navigateur.
- **`process`** : objet global qui représente le programme en cours.
- **STDIN** : entrée standard, canal par lequel un programme reçoit des données.
- **STDOUT** : sortie standard, canal où un programme écrit ses résultats.
