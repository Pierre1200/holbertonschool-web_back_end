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

## 3. Enchaîner `then`, `catch` et `finally`

**En bref.** On branche des gestionnaires sur une promesse : `then` pour le
succès, `catch` pour l'échec, `finally` pour les deux. Chaque méthode renvoie
une nouvelle promesse, dont la valeur est ce que renvoie le gestionnaire.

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

**Quand s'en servir.** Pour traiter un résultat asynchrone : transformer la
valeur (`then`), récupérer une erreur (`catch`), faire un nettoyage ou un
journal quoi qu'il arrive (`finally`).

**Questions**

- *Pourquoi des parenthèses autour de l'objet dans `() => ({ ... })` ?* —
  Sans elles, `{` ouvre un bloc d'instructions et la fonction renvoie
  `undefined`.
- *Dans quel état est la chaîne après un `catch` qui renvoie une valeur ?* —
  Tenue : l'erreur est prise en charge et la valeur renvoyée passe à la suite.
- *`finally` modifie-t-il la valeur ?* — Non, il laisse passer celle de
  l'étape précédente.

## 4. Attendre plusieurs promesses : `Promise.all`

**En bref.** `Promise.all` regroupe un tableau de promesses en une seule.
Elle est tenue quand toutes le sont, avec le tableau de leurs valeurs dans
l'ordre donné ; elle est rompue dès que l'une l'est.

```js
import { uploadPhoto, createUser } from './utils'; // import nommé : accolades

export default function handleProfileSignup() {
  return Promise.all([uploadPhoto(), createUser()])          // les deux en parallèle
    .then(([photo, user]) => {                               // déstructure le tableau des valeurs
      console.log(`${photo.body} ${user.firstName} ${user.lastName}`);
    })
    .catch(() => console.log('Signup system offline'));      // une seule rompue suffit
}
```

**Quand s'en servir.** Quand plusieurs opérations indépendantes doivent toutes
réussir avant de continuer : on les lance ensemble au lieu de les attendre
l'une après l'autre.

**Questions**

- *Dans quel ordre arrivent les valeurs ?* — Dans l'ordre du tableau donné,
  pas dans l'ordre où les promesses se règlent.
- *Que se passe-t-il si une promesse échoue ?* — `Promise.all` est rompue
  tout de suite avec cette erreur, sans attendre les autres.
- *Que fait `[photo, user]` dans les paramètres ?* — Une déstructuration :
  la première case du tableau va dans `photo`, la seconde dans `user`.

## 5. Promesse déjà tenue : `Promise.resolve`

**En bref.** `Promise.resolve(valeur)` fabrique directement une promesse
tenue avec cette valeur, sans exécuteur. C'est une méthode statique : elle
s'appelle sur la classe `Promise`.

```js
export default function signUpUser(firstName, lastName) {
  return Promise.resolve({ firstName, lastName }); // { firstName: firstName, ... } en abrégé
}
```

```js
Promise.resolve(valeur);                   // ces deux lignes
new Promise((resolve) => resolve(valeur)); // sont équivalentes
```

**Quand s'en servir.** Quand la valeur est déjà connue mais que l'appelant
attend une promesse : simulation d'une API, valeur en cache, tests.

**Questions**

- *Quelle différence avec `new Promise` ?* — Aucune sur le résultat ;
  `Promise.resolve` est plus court quand il n'y a rien à attendre.
- *Que donne `Promise.resolve` sur une promesse ?* — La même promesse,
  renvoyée telle quelle.
- *Pourquoi `{ firstName, lastName }` ?* — Notation abrégée : propriété et
  variable portent le même nom. `airbnb-base` l'impose (`object-shorthand`).

## 6. Promesse déjà rompue : `Promise.reject`

**En bref.** `Promise.reject(erreur)` fabrique directement une promesse
rompue avec cette erreur, sans exécuteur. C'est le pendant de
`Promise.resolve`.

```js
export default function uploadPhoto(filename) {
  return Promise.reject(new Error(`${filename} cannot be processed`)); // rompue avec un Error
}
```

```js
uploadPhoto('a.jpg').catch((e) => console.log(e.message)); // a.jpg cannot be processed
```

**Quand s'en servir.** Quand l'échec est connu d'avance mais que l'appelant
attend une promesse : paramètre invalide, simulation d'une panne, tests.

**Questions**

- *Avec quoi rompre une promesse ?* — Un objet `Error`, pour garder la pile
  d'appels. `airbnb-base` refuse une chaîne seule (`prefer-promise-reject-errors`).
- *Comment récupérer le message ?* — Avec `.catch((e) => ...)`, puis
  `e.message`.
- *`Promise.reject` sur une promesse la renvoie-t-elle, comme `resolve` ?* —
  Non : il crée une nouvelle promesse rompue, dont la raison est la promesse
  passée.

## 7. Bilan de toutes les promesses : `Promise.allSettled`

**En bref.** `Promise.allSettled` attend que toutes les promesses soient
réglées et n'échoue jamais. Sa valeur décrit chaque résultat :
`{ status: 'fulfilled', value }` ou `{ status: 'rejected', reason }`.

```js
import signUpUser from './4-user-promise';   // exports par défaut :
import uploadPhoto from './5-photo-reject';  // pas d'accolades

export default function handleProfileSignup(firstName, lastName, fileName) {
  return Promise.allSettled([signUpUser(firstName, lastName), uploadPhoto(fileName)])
    .then((results) => results.map((result) => ({  // un nouvel objet par résultat
      status: result.status,                       // 'fulfilled' ou 'rejected'
      value: result.status === 'fulfilled' ? result.value : String(result.reason),
    })));
}
```

| Méthode | Tenue quand | Rompue quand |
| --- | --- | --- |
| `Promise.all` | toutes sont tenues | une seule est rompue |
| `Promise.allSettled` | toutes sont réglées | jamais |

**Quand s'en servir.** Quand on veut le résultat de chaque opération, même si
certaines échouent : rapport d'envoi, traitement par lots.

**Questions**

- *Différence avec `Promise.all` ?* — `all` s'arrête au premier échec ;
  `allSettled` attend tout et rend le bilan, échecs compris.
- *Où est l'erreur d'une promesse rompue ?* — Dans la clé `reason`, pas
  `value` : d'où le `map` pour suivre l'énoncé.
- *Que fait `String(erreur)` ?* — Il donne `Error: <message>`.

## 8. La plus rapide l'emporte : `Promise.race`

**En bref.** `Promise.race` se règle comme la première promesse qui se
règle : tenue avec sa valeur, ou rompue avec son erreur. Les autres sont
ignorées.

```js
export default function loadBalancer(chinaDownload, USDownload) {
  return Promise.race([chinaDownload, USDownload]); // le premier serveur qui répond gagne
}
```

| Méthode | Retient | Si la première réglée échoue |
| --- | --- | --- |
| `Promise.race` | la première réglée | rompue |
| `Promise.any` | la première tenue | attend une promesse tenue |

**Quand s'en servir.** Pour garder la réponse la plus rapide entre plusieurs
sources, ou pour imposer un délai maximal en faisant courir une minuterie
contre l'opération.

**Questions**

- *`race` arrête-t-elle les promesses perdantes ?* — Non : elles continuent,
  leur résultat est simplement ignoré.
- *Différence avec `Promise.any` ?* — `race` retient le premier résultat,
  même un échec ; `any` retient le premier succès.
- *Que donne `Promise.race([])` ?* — Une promesse qui reste en attente pour
  toujours.

## 9. Lever une erreur : `throw`

**En bref.** `throw` interrompt la fonction sur-le-champ et fait remonter une
erreur vers l'appelant. Si personne ne l'attrape, le programme s'arrête.

```js
export default function divideFunction(numerator, denominator) {
  if (denominator === 0) {                 // === : égalité stricte, sans conversion
    throw new Error('cannot divide by 0'); // arrête la fonction ici
  }
  return numerator / denominator;          // atteint seulement si denominator ≠ 0
}
```

**Quand s'en servir.** Quand une fonction reçoit une donnée avec laquelle
elle ne peut pas continuer : mieux vaut s'arrêter avec un message clair que
renvoyer une valeur absurde.

**Questions**

- *Que donne `10 / 0` sans le `throw` ?* — `Infinity`, sans aucune erreur ;
  `0 / 0` donne `NaN`. JavaScript ne lève rien de lui-même.
- *Pourquoi pas de `else` après le `throw` ?* — `throw` termine déjà la
  fonction : la suite ne s'exécute que dans l'autre cas.
- *`throw Error(...)` ou `throw new Error(...)` ?* — Même résultat ; `new`
  est plus explicite.

## 10. Attraper une erreur : `try`, `catch`, `finally`

**En bref.** `try` exécute le code risqué, `catch` reçoit l'erreur s'il y en
a une, `finally` s'exécute dans tous les cas. Une erreur attrapée n'arrête
plus le programme.

```js
export default function guardrail(mathFunction) {
  const queue = [];                         // const : la variable, pas le contenu
  try {
    queue.push(mathFunction());             // appelle la fonction reçue, garde sa valeur
  } catch (error) {
    queue.push(String(error));              // 'Error: cannot divide by 0'
  } finally {
    queue.push('Guardrail was processed');  // toujours exécuté
  }
  return queue;
}
```

| Synchrone | Promesse |
| --- | --- |
| `try { ... }` | `.then(...)` |
| `catch (error) { ... }` | `.catch(...)` |
| `finally { ... }` | `.finally(...)` |

**Quand s'en servir.** Autour d'un appel qui peut lever une erreur, quand on
sait quoi faire de l'échec : journaliser, renvoyer une valeur de repli,
libérer une ressource dans `finally`.

**Questions**

- *Si `mathFunction()` lève une erreur, le `push` du `try` a-t-il lieu ?* —
  Non : l'exécution saute directement au `catch`.
- *`finally` s'exécute-t-il après un `return` dans le `try` ?* — Oui, avant
  que la fonction ne rende la main.
- *Pourquoi `const queue` si on modifie le tableau ?* — `const` interdit de
  réaffecter la variable, pas de modifier le contenu du tableau.

## Glossaire

- **Booléen** — Valeur qui vaut soit `true`, soit `false`.
- **Chaîne de promesses** — Suite de `then`, `catch` et `finally`, chacun renvoyant une nouvelle promesse.
- **Déstructuration** — Écriture qui range les cases d'un tableau ou les propriétés d'un objet dans des variables.
- **Gabarit de chaîne** — Chaîne entre accents graves où `${...}` insère une valeur.
- **Import nommé** — Import d'une valeur exportée sous son nom, écrit entre accolades.
- **Load balancer** — Répartiteur de charge : distribue les requêtes entre plusieurs serveurs.
- **`map`** — Méthode de tableau qui fabrique un nouveau tableau en transformant chaque case.
- **Méthode statique** — Méthode appelée sur la classe elle-même, comme `Promise.resolve`.
- **Notation abrégée des propriétés** — `{ nom }` pour `{ nom: nom }`.
- **Opérateur ternaire** — `condition ? si_vrai : si_faux`, un `if`/`else` qui produit une valeur.
- **Réglée** — Se dit d'une promesse qui n'est plus en attente : tenue ou rompue.
- **Égalité stricte** — `===` : compare la valeur et le type, sans conversion.
- **Fonction de rappel** — Fonction passée en argument à une autre, qui l'appellera (*callback*).
- **Gestionnaire** — Fonction branchée sur une promesse, appelée quand elle se règle.
- **Lever une erreur** — Interrompre l'exécution avec `throw` et faire remonter l'erreur.
- **Exécuteur** — Fonction passée à `new Promise`, qui reçoit `resolve` et `reject`.
- **Objet `Error`** — Erreur portant un message (`message`) et la pile d'appels (`stack`).
- **Pile d'appels** — Liste des fonctions en cours au moment d'une erreur.
- **Promesse** — Objet représentant le résultat, futur, d'une opération asynchrone.
- **`reject`** — Fonction qui fait passer une promesse à l'état « rompue ».
- **`resolve`** — Fonction qui fait passer une promesse à l'état « tenue ».
