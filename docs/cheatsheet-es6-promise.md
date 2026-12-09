# ES6 Promises — fiche

Une section par notion du projet : ce que c'est, la syntaxe tirée des
tâches, quand s'en servir, et les questions qu'on peut te poser. Le cours
complet est dans `docs/course-es6-promise.md`.

## Commandes

Depuis `ES6_promise/`, sauf mention contraire.

| But | Commande |
| --- | --- |
| Passer sur Node 20 (à chaque nouveau terminal) | `nvm use` |
| Installer les dépendances | `npm install` |
| Lancer le test d'une tâche | `npm run dev 0-main.js` |
| Contrôler une tâche avec ESLint | `npm run lint 0-promise.js` |
| Régénérer la fiche en PDF (depuis la racine) | `./scripts/build-cheatsheet-pdf.py docs/cheatsheet-es6-promise.md` |

## Vue d'ensemble des tâches

| Tâche | Fichier | Instruction clé |
| --- | --- | --- |
| 0 | `0-promise.js` | `new Promise(() => {})` |
| 1 | `1-promise.js` | `resolve({ … })` ou `reject(new Error(…))` |
| 2 | `2-then.js` | `.then(…).catch(…).finally(…)` |
| 3 | `3-all.js` | `Promise.all([uploadPhoto(), createUser()])` |
| 4 | `4-user-promise.js` | `Promise.resolve({ firstName, lastName })` |
| 5 | `5-photo-reject.js` | `Promise.reject(new Error(…))` |
| 6 | `6-final-user.js` | `Promise.allSettled([…])` puis `map` |
| 7 | `7-load_balancer.js` | `Promise.race([chinaDownload, USDownload])` |
| 8 | `8-try.js` | `throw new Error('cannot divide by 0')` |
| 9 | `9-try.js` | `try { … } catch (error) { … } finally { … }` |

## Correspondances `then` et `async`/`await`

| Besoin | Avec `then` | Avec `async`/`await` |
| --- | --- | --- |
| Lire la valeur | `p.then((v) => …)` | `const v = await p;` |
| Traiter l'échec | `p.catch((e) => …)` | `try { await p; } catch (e) { … }` |
| Toujours exécuter | `p.finally(() => …)` | `finally { … }` |
| Attendre plusieurs promesses | `Promise.all([a, b]).then(([x, y]) => …)` | `const [x, y] = await Promise.all([a, b]);` |
| Renvoyer une valeur | `return Promise.resolve(v);` | `return v;` dans une fonction `async` |
| Signaler un échec | `return Promise.reject(e);` | `throw e;` dans une fonction `async` |

## 1. Créer une promesse — tâches 0 et 1

**En bref.** Une promesse représente un résultat à venir. Elle naît « en
attente », puis devient une fois pour toutes « tenue » (avec une valeur) ou
« rompue » (avec une erreur). L'exécuteur reçoit `resolve` et `reject`.

```js
export default function getFullResponseFromAPI(success) {
  return new Promise((resolve, reject) => {  // l'exécuteur s'exécute tout de suite
    if (success) {
      resolve({ status: 200, body: 'Success' });                  // tenue avec cet objet
    } else {
      reject(new Error('The fake API is not working currently')); // rompue avec cette erreur
    }
  });
}
```

**Quand s'en servir.** Pour envelopper une opération dont le résultat arrive
plus tard (réseau, fichier, minuterie), sans bloquer le programme.

**Questions**

- *Quels sont les trois états d'une promesse ?* — En attente (*pending*),
  tenue (*fulfilled*), rompue (*rejected*). Une fois réglée, elle ne change
  plus.
- *Pourquoi rompre avec `new Error(…)` plutôt qu'une chaîne ?* — `Error`
  garde la pile d'appels ; `airbnb-base` l'impose
  (`prefer-promise-reject-errors`).
- *Et une promesse rompue que personne ne prend en charge ?* — Depuis Node 15,
  le programme s'arrête.

## 2. Promesses déjà réglées — tâches 4 et 5

**En bref.** `Promise.resolve(valeur)` et `Promise.reject(erreur)`
fabriquent directement une promesse tenue ou rompue, sans exécuteur. Ce sont
des méthodes statiques, appelées sur la classe `Promise`.

```js
export default function signUpUser(firstName, lastName) {
  return Promise.resolve({ firstName, lastName }); // notation abrégée des propriétés
}
```

```js
export default function uploadPhoto(filename) {
  return Promise.reject(new Error(`${filename} cannot be processed`));
}
```

**Quand s'en servir.** Quand le résultat est connu d'avance mais que
l'appelant attend une promesse : API simulée, valeur en cache, tests.

**Questions**

- *Équivalent avec `new Promise` ?* — `new Promise((resolve) =>
  resolve(valeur))` ; même résultat, en plus long.
- *Que donne `Promise.resolve` sur une promesse ?* — La même promesse ;
  `Promise.reject`, lui, en crée une nouvelle, rompue avec la promesse comme
  raison.
- *Pourquoi `{ firstName, lastName }` ?* — Propriété et variable portent le
  même nom ; `airbnb-base` impose l'écriture abrégée (`object-shorthand`).

## 3. Gestionnaires `then`, `catch`, `finally` — tâche 2

**En bref.** On branche des gestionnaires sur une promesse. Chaque méthode
renvoie une nouvelle promesse dont la valeur est ce que renvoie le
gestionnaire : d'où les chaînes.

```js
export default function handleResponseFromAPI(promise) {
  return promise                                                // renvoie toute la chaîne
    .then(() => ({ status: 200, body: 'success' }))             // tenue : produit l'objet
    .catch(() => new Error())                                   // rompue : produit une erreur vide
    .finally(() => console.log('Got a response from the API')); // dans tous les cas
}
```

| Méthode | Appelée quand | Reçoit |
| --- | --- | --- |
| `then(f)` | la promesse est tenue | la valeur |
| `catch(f)` | la promesse est rompue | l'erreur |
| `finally(f)` | la promesse est réglée | rien |

**Quand s'en servir.** Pour transformer une valeur (`then`), récupérer un
échec (`catch`), faire un nettoyage ou un journal quoi qu'il arrive
(`finally`).

**Questions**

- *Pourquoi `() => ({ … })` ?* — Sans parenthèses, `{` ouvre un bloc
  d'instructions et la fonction renvoie `undefined`.
- *Après un `catch` qui renvoie une valeur, la chaîne est-elle rompue ?* —
  Non, tenue : l'erreur a été prise en charge.
- *`finally` change-t-il la valeur ?* — Non, il laisse passer celle de
  l'étape précédente.

## 4. Combiner plusieurs promesses — tâches 3, 6 et 7

**En bref.** Trois méthodes statiques reçoivent un tableau de promesses et en
renvoient une seule. Elles diffèrent par ce qu'elles attendent et par leur
façon d'échouer.

```js
Promise.all([uploadPhoto(), createUser()])            // tâche 3
  .then(([photo, user]) => { … })                     // valeurs dans l'ordre du tableau
  .catch(() => console.log('Signup system offline'));
```

```js
Promise.allSettled([signUpUser(firstName, lastName), uploadPhoto(fileName)]) // tâche 6
  .then((results) => results.map((result) => ({
    status: result.status,                                                  // 'fulfilled' ou 'rejected'
    value: result.status === 'fulfilled' ? result.value : String(result.reason),
  })));
```

```js
Promise.race([chinaDownload, USDownload]); // tâche 7 : le premier serveur qui répond gagne
```

| Méthode | Tenue quand | Rompue quand |
| --- | --- | --- |
| `Promise.all` | toutes sont tenues | dès qu'une est rompue |
| `Promise.allSettled` | toutes sont réglées | jamais |
| `Promise.race` | la première réglée est tenue | la première réglée est rompue |
| `Promise.any` | la première est tenue | toutes sont rompues |

**Quand s'en servir.** `all` quand tout doit réussir ; `allSettled` pour un
bilan complet ; `race` pour la réponse la plus rapide ou un délai maximal.

**Questions**

- *Dans quel ordre `all` rend-elle les valeurs ?* — Dans l'ordre du tableau
  donné, pas dans l'ordre d'arrivée.
- *`race` arrête-t-elle les promesses perdantes ?* — Non, elles continuent ;
  leur résultat est ignoré.
- *Où `allSettled` range-t-elle l'erreur ?* — Dans `reason`, pas `value` :
  d'où le `map` de la tâche 6.

## 5. Erreurs synchrones : `throw`, `try`, `catch` — tâches 8 et 9

**En bref.** `throw` interrompt la fonction et fait remonter une erreur.
`try` exécute le code risqué, `catch` reçoit l'erreur, `finally` s'exécute
dans tous les cas. Une erreur attrapée n'arrête plus le programme.

```js
export default function divideFunction(numerator, denominator) {
  if (denominator === 0) {                 // === : égalité stricte
    throw new Error('cannot divide by 0'); // arrête la fonction ici
  }
  return numerator / denominator;
}
```

```js
export default function guardrail(mathFunction) {
  const queue = [];                         // const : la variable, pas le contenu
  try {
    queue.push(mathFunction());             // sauté si mathFunction lève une erreur
  } catch (error) {
    queue.push(String(error));              // 'Error: cannot divide by 0'
  } finally {
    queue.push('Guardrail was processed');  // toujours exécuté
  }
  return queue;
}
```

**Quand s'en servir.** `throw` quand une fonction ne peut pas continuer avec
ce qu'elle reçoit ; `try`/`catch` autour d'un appel dont on sait traiter
l'échec.

**Questions**

- *Que donne `10 / 0` sans `throw` ?* — `Infinity`, sans erreur ; `0 / 0`
  donne `NaN`.
- *`finally` s'exécute-t-il après un `return` dans le `try` ?* — Oui, avant
  que la fonction ne rende la main.
- *`try`/`catch` attrape-t-il une promesse rompue ?* — Seulement avec
  `await` ; sans lui, la promesse échoue plus tard, hors du `try`.

## 6. `async` et `await` — objectif du projet, test de la tâche 7

**En bref.** Une fonction `async` renvoie toujours une promesse. À
l'intérieur, `await` suspend la fonction jusqu'au règlement d'une promesse et
donne sa valeur, ou lève son erreur.

```js
const test = async () => {                              // 7-main.js
  console.log(await loadBalancer(promiseUK, promiseFR)); // attend la plus rapide
};
```

```js
export default async function handleProfileSignup() {   // tâche 3, réécrite
  try {
    const [photo, user] = await Promise.all([uploadPhoto(), createUser()]);
    console.log(`${photo.body} ${user.firstName} ${user.lastName}`);
  } catch (error) {
    console.log('Signup system offline');
  }
}
```

**Quand s'en servir.** Pour écrire une suite d'étapes asynchrones comme du
code ordinaire, avec `try`/`catch` pour les erreurs.

**Questions**

- *Que renvoie une fonction `async` qui fait `return 5` ?* — Une promesse
  tenue avec `5` ; si elle lève une erreur, une promesse rompue.
- *Peut-on écrire `await` dans une fonction ordinaire ?* — Non :
  `SyntaxError: await is only valid in async functions`.
- *Deux `await` à la suite, ou `Promise.all` ?* — Deux `await` attendent
  l'une après l'autre ; `Promise.all` attend les deux en parallèle.

## Glossaire

- **`async`** — Mot-clé qui fait d'une fonction une fonction renvoyant toujours une promesse.
- **`await`** — Opérateur qui suspend une fonction `async` jusqu'au règlement d'une promesse.
- **Booléen** — Valeur qui vaut soit `true`, soit `false`.
- **Chaîne de promesses** — Suite de `then`, `catch` et `finally`, chacun renvoyant une nouvelle promesse.
- **Déstructuration** — Écriture qui range les cases d'un tableau ou les propriétés d'un objet dans des variables.
- **Égalité stricte** — `===` : compare la valeur et le type, sans conversion.
- **Exécuteur** — Fonction passée à `new Promise`, qui reçoit `resolve` et `reject`.
- **Fonction de rappel** — Fonction passée en argument à une autre, qui l'appellera (*callback*).
- **Gabarit de chaîne** — Chaîne entre accents graves où `${…}` insère une valeur.
- **Gestionnaire** — Fonction branchée sur une promesse, appelée quand elle se règle.
- **Import nommé** — Import d'une valeur exportée sous son nom, écrit entre accolades.
- **Lever une erreur** — Interrompre l'exécution avec `throw` et faire remonter l'erreur.
- **Load balancer** — Répartiteur de charge : distribue les requêtes entre plusieurs serveurs.
- **`map`** — Méthode de tableau qui fabrique un nouveau tableau en transformant chaque case.
- **Méthode statique** — Méthode appelée sur la classe elle-même, comme `Promise.resolve`.
- **Notation abrégée des propriétés** — `{ nom }` pour `{ nom: nom }`.
- **Objet `Error`** — Erreur portant un message (`message`) et la pile d'appels (`stack`).
- **Opérateur ternaire** — `condition ? si_vrai : si_faux`, un `if`/`else` qui produit une valeur.
- **Pile d'appels** — Liste des fonctions en cours au moment d'une erreur.
- **Promesse** — Objet représentant le résultat, futur, d'une opération asynchrone.
- **Réglée** — Se dit d'une promesse qui n'est plus en attente : tenue ou rompue.
- **`reject`** — Fonction qui fait passer une promesse à l'état « rompue ».
- **`resolve`** — Fonction qui fait passer une promesse à l'état « tenue ».
