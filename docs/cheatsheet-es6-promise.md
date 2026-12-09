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

## Glossaire

- **Exécuteur** — Fonction passée à `new Promise`, qui reçoit `resolve` et `reject`.
- **Promesse** — Objet représentant le résultat, futur, d'une opération asynchrone.
- **`reject`** — Fonction qui fait passer une promesse à l'état « rompue ».
- **`resolve`** — Fonction qui fait passer une promesse à l'état « tenue ».
