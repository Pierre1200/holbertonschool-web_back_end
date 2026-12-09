# ES6 Promises — fiche

Une section par notion du projet : ce que c'est, la syntaxe tirée des
tâches, quand s'en servir, et les questions qu'on peut te poser.

## Commandes

Depuis `ES6_promise/`, sauf mention contraire.

| But | Commande |
| --- | --- |
| Passer sur Node 20 (à chaque nouveau terminal) | `nvm use` |
| Installer les dépendances | `npm install` |
| Lancer le test d'une tâche | `npm run dev 0-main.js` |
| Contrôler une tâche avec ESLint | `npm run lint 0-promise.js` |
| Régénérer la fiche en PDF (depuis la racine) | `./scripts/build-cheatsheet-pdf.py docs/cheatsheet-es6-promise.md` |

## 1. Créer une promesse

**En bref.** Une promesse est un objet qui représente un résultat à venir.
Elle naît « en attente », puis devient une fois pour toutes « tenue » (avec
une valeur) ou « rompue » (avec une erreur).

```js
export default function getResponseFromAPI() {
  return new Promise(() => {}); // exécuteur vide : la promesse reste en attente
}
```

```js
new Promise((resolve, reject) => { // l'exécuteur est appelé tout de suite
  resolve('ok');                   // passe la promesse à « tenue », valeur 'ok'
  // reject(new Error('échec'));   // ou la passe à « rompue »
});
```

**Quand s'en servir.** Pour toute opération dont le résultat arrive plus tard
(réseau, fichier, minuterie), afin de ne pas bloquer le programme pendant
l'attente.

**Questions**

- *Quels sont les trois états d'une promesse ?* — En attente (*pending*),
  tenue (*fulfilled*), rompue (*rejected*). Une fois réglée, elle ne change
  plus d'état.
- *Quand l'exécuteur s'exécute-t-il ?* — Immédiatement, pendant le
  `new Promise`, de façon synchrone.
- *Comment vérifier qu'un objet est une promesse ?* — `objet instanceof
  Promise` renvoie `true` s'il a été fabriqué par la classe `Promise`.

## 2. Tenir ou rompre une promesse

**En bref.** Dans l'exécuteur, `resolve(valeur)` tient la promesse et
`reject(erreur)` la rompt. On rompt avec un objet `Error`, qui porte un
message et la pile d'appels.

```js
export default function getFullResponseFromAPI(success) {
  return new Promise((resolve, reject) => {
    if (success) {
      resolve({ status: 200, body: 'Success' });                  // tenue avec cet objet
    } else {
      reject(new Error('The fake API is not working currently')); // rompue avec cette erreur
    }
  });
}
```

**Quand s'en servir.** Dès que l'opération peut échouer : un appel `resolve`
pour le chemin réussi, un appel `reject` pour chaque cas d'échec.

**Questions**

- *Pourquoi rejeter avec `new Error(...)` plutôt qu'une chaîne ?* — Un
  `Error` garde la pile d'appels (`stack`), qui dit où l'échec est né ; une
  chaîne n'a ni pile ni type.
- *Que se passe-t-il si une promesse rompue n'est pas prise en charge ?* —
  Depuis Node 15, le programme s'arrête avec l'erreur.
- *Et si l'exécuteur lève une exception avec `throw` ?* — La promesse est
  rompue avec cette exception, comme par `reject`.

## Glossaire

- **Booléen** — Valeur qui vaut soit `true`, soit `false`.
- **Exécuteur** — Fonction passée à `new Promise`, qui reçoit `resolve` et `reject`.
- **Objet `Error`** — Erreur portant un message (`message`) et la pile d'appels (`stack`).
- **Pile d'appels** — Liste des fonctions en cours au moment d'une erreur.
- **Promesse** — Objet représentant le résultat, futur, d'une opération asynchrone.
- **`reject`** — Fonction qui fait passer une promesse à l'état « rompue ».
- **`resolve`** — Fonction qui fait passer une promesse à l'état « tenue ».
