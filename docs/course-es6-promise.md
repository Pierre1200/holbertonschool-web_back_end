# ES6 Promises — cours

Ce cours reprend les notions du projet ES6 Promises dans l'ordre où il faut
les comprendre, avec les exemples des tâches. La fiche
`docs/cheatsheet-es6-promise.md` en est le résumé à garder sous la main.

## Avant de commencer

**Objectifs du projet.** À la fin, tu dois savoir expliquer sans aide :

- ce qu'est une promesse, à quoi elle sert et comment elle fonctionne ;
- comment se servir de `then`, `resolve` et `catch` ;
- comment se servir de chaque méthode de l'objet `Promise` ;
- `throw` et `try` ;
- l'opérateur `await` ;
- comment écrire une fonction `async`.

**Comment lire ce cours.** Les rappels d'abord, puis les chapitres dans
l'ordre. Chacun se termine par les erreurs fréquentes. Tous les résultats
cités ont été obtenus en exécutant le code avec Node 20.15.1.
L'auto-évaluation, à la fin, sert à vérifier que tout est acquis.

## Rappels — les bases à avoir

### Les fonctions fléchées

Une fonction fléchée est une écriture courte d'une fonction anonyme :

```js
const double = (x) => x * 2;      // une expression : renvoyée sans return
const log = () => { console.log('a'); }; // un bloc : rien n'est renvoyé sans return
const make = () => ({ a: 1 });    // un objet : entre parenthèses
```

Sans les parenthèses de la dernière ligne, `{` serait lu comme le début d'un
bloc, et la fonction renverrait `undefined`. Ce piège revient aux tâches 2
et 6.

### Les fonctions passées en argument

En JavaScript, une fonction est une valeur comme une autre : on peut la
passer à une autre fonction, qui l'appellera plus tard. On parle de
**fonction de rappel** (*callback*). C'est ainsi que fonctionnent
`setTimeout`, les gestionnaires des promesses et `guardrail` à la tâche 9.

### La déstructuration

La déstructuration range les cases d'un tableau, ou les propriétés d'un
objet, dans des variables :

```js
const [photo, user] = [{ body: 'p' }, { firstName: 'G' }];
photo.body;     // 'p'
user.firstName; // 'G'
```

Elle fonctionne aussi dans les paramètres d'une fonction :
`([photo, user]) => …` reçoit un tableau et nomme ses deux cases (tâche 3).

### Les gabarits de chaîne

Entre accents graves, `${…}` est remplacé par une valeur :

```js
`${filename} cannot be processed` // 'a.jpg cannot be processed' si filename vaut 'a.jpg'
```

### Les modules

Chaque fichier est un module. Il partage des valeurs avec `export` :

| Côté fichier exporté | Côté fichier qui importe |
| --- | --- |
| `export default function f() {}` | `import f from './fichier';` |
| `export function g() {}` | `import { g } from './fichier';` |

L'export par défaut s'importe sans accolades, sous le nom qu'on veut. L'export
nommé s'importe entre accolades, sous son nom. `utils.js` exporte
`uploadPhoto` et `createUser` par leur nom ; les tâches 4 et 5 exportent leur
fonction par défaut.

### L'objet `Error`

Une erreur se fabrique avec `new Error(message)`. Elle porte deux
informations : `message`, le texte, et `stack`, la **pile d'appels**, liste
des fonctions en cours au moment où l'erreur a été créée.

```js
const e = new Error('cannot divide by 0');
e.message;  // 'cannot divide by 0'
String(e);  // 'Error: cannot divide by 0'
```

Une simple chaîne n'a ni message ni pile : c'est pourquoi on rompt toujours
une promesse avec un `Error`.

## Chapitre 1 — Synchrone et asynchrone

### Le code synchrone

Par défaut, les instructions s'exécutent l'une après l'autre : chacune
attend que la précédente soit finie. C'est le code **synchrone**.

### Le code asynchrone

Certaines opérations prennent du temps sans occuper le processeur : attendre
une réponse réseau, lire un fichier, laisser passer un délai. Les attendre de
façon synchrone bloquerait tout le programme. JavaScript les rend donc
**asynchrones** : on lance l'opération, le programme continue, et une
fonction de rappel s'exécutera quand le résultat sera là.

```js
setTimeout(() => console.log('plus tard'), 100); // appelle la fonction dans 100 ms
console.log('tout de suite');
```

`tout de suite` s'affiche en premier. Même avec un délai de 0 ms, la fonction
passée à `setTimeout` attend la fin du code synchrone en cours.

### L'ordre d'exécution

Le moteur JavaScript termine toujours le code synchrone en cours avant
d'exécuter un rappel. Les gestionnaires de promesses passent avant les
minuteries :

```js
setTimeout(() => order.push('setTimeout 0'), 0);
Promise.resolve().then(() => order.push('then'));
order.push('synchrone');
// ordre obtenu : synchrone > then > setTimeout 0
```

### Pourquoi les promesses

Avec des rappels seuls, chaque étape se range dans le rappel de la
précédente : le code s'enfonce vers la droite et la gestion des erreurs se
répète à chaque niveau. La promesse remplace ce rappel par un **objet** que
la fonction renvoie tout de suite, et sur lequel on dira plus tard quoi faire
du résultat.

### Erreurs fréquentes

- Croire qu'un `setTimeout(f, 0)` s'exécute immédiatement : il attend la fin
  du code synchrone.
- Lire la valeur d'une opération asynchrone juste après l'avoir lancée :
  elle n'existe pas encore.

## Chapitre 2 — Créer une promesse

### Les trois états

Une promesse est toujours dans l'un de ces états :

| État | Nom anglais | Contenu |
| --- | --- | --- |
| En attente | *pending* | rien encore |
| Tenue | *fulfilled* | une valeur |
| Rompue | *rejected* | une erreur |

Une promesse tenue ou rompue est dite **réglée** (*settled*). Le passage est
définitif : une promesse réglée ne change plus jamais d'état.

### L'exécuteur

On fabrique une promesse avec `new Promise(executor)`. L'**exécuteur** est
une fonction que le moteur appelle **immédiatement**, pendant le
`new Promise`, en lui passant deux fonctions :

- `resolve(valeur)` tient la promesse avec cette valeur ;
- `reject(erreur)` la rompt avec cette erreur.

La tâche 0 ne demande qu'une promesse, sans contenu :

```js
export default function getResponseFromAPI() {
  return new Promise(() => {});
}
```

L'exécuteur est vide : la promesse reste en attente pour toujours. Le test
vérifie seulement `response instanceof Promise`.

### Tenir ou rompre

La tâche 1 choisit selon un booléen :

```js
export default function getFullResponseFromAPI(success) {
  return new Promise((resolve, reject) => {
    if (success) {
      resolve({ status: 200, body: 'Success' });
    } else {
      reject(new Error('The fake API is not working currently'));
    }
  });
}
```

`console.log` d'une promesse montre son état : `Promise { { status: 200,
body: 'Success' } }` pour la première, `Promise { <rejected> Error: … }`
pour la seconde.

### Seul le premier appel compte

Une fois la promesse réglée, les appels suivants à `resolve` ou `reject` sont
ignorés :

```js
new Promise((res, rej) => { res('a'); rej(new Error('b')); }); // tenue avec 'a'
```

Si l'exécuteur lève une exception avec `throw`, la promesse est rompue avec
cette exception, comme par `reject`.

### La promesse rompue non prise en charge

Depuis Node 15, une promesse rompue sans aucun `catch` arrête le programme.
C'est ce qui se passe à la fin des tests des tâches 1 et 5 :
`triggerUncaughtException`, puis l'erreur. Ce n'est pas une faute du code :
personne ne gère l'échec.

### Erreurs fréquentes

- Rompre avec une chaîne : `reject('échec')`. La pile d'appels est perdue, et
  `airbnb-base` le refuse (`prefer-promise-reject-errors`).
- Oublier le `return` devant `new Promise` : la fonction renvoie `undefined`.
- Croire que l'exécuteur s'exécute plus tard : il s'exécute tout de suite,
  seul le résultat peut arriver plus tard.

## Chapitre 3 — Promesses déjà réglées

### `Promise.resolve`

Quand la valeur est déjà connue, `Promise.resolve(valeur)` fabrique
directement une promesse tenue. C'est une **méthode statique** : elle
s'appelle sur la classe `Promise`, pas sur une promesse. La tâche 4 :

```js
export default function signUpUser(firstName, lastName) {
  return Promise.resolve({ firstName, lastName });
}
```

`{ firstName, lastName }` est la **notation abrégée** de
`{ firstName: firstName, lastName: lastName }`. La forme longue provoque deux
erreurs ESLint `object-shorthand`.

Appliquée à une promesse, `Promise.resolve` la renvoie telle quelle.

### `Promise.reject`

Son pendant fabrique une promesse rompue. La tâche 5 :

```js
export default function uploadPhoto(filename) {
  return Promise.reject(new Error(`${filename} cannot be processed`));
}
```

Contrairement à `Promise.resolve`, `Promise.reject` appliquée à une promesse
crée une **nouvelle** promesse rompue, dont la raison est la promesse passée.

### À quoi servent-elles

| Écriture courte | Équivalent |
| --- | --- |
| `Promise.resolve(v)` | `new Promise((resolve) => resolve(v))` |
| `Promise.reject(e)` | `new Promise((resolve, reject) => reject(e))` |

Elles servent quand l'appelant attend une promesse mais que le résultat est
connu d'avance : les fonctions de `utils.js` simulent ainsi une API.

### Erreurs fréquentes

- Écrire `{ firstName: firstName }` : refusé par `object-shorthand`.
- Confondre `uploadPhoto` de la tâche 5 avec celle de `utils.js` : même nom,
  deux fichiers, deux fonctions différentes.

## Chapitre 4 — Consommer une promesse : `then`, `catch`, `finally`

### Les trois gestionnaires

| Méthode | Appelée quand | Reçoit |
| --- | --- | --- |
| `then(f)` | la promesse est tenue | la valeur |
| `catch(f)` | la promesse est rompue | l'erreur |
| `finally(f)` | la promesse est réglée | rien |

### La chaîne

Chaque méthode renvoie une **nouvelle** promesse, dont la valeur est ce que
renvoie le gestionnaire. On peut donc les écrire à la suite. La tâche 2 :

```js
export default function handleResponseFromAPI(promise) {
  return promise
    .then(() => ({ status: 200, body: 'success' }))
    .catch(() => new Error())
    .finally(() => console.log('Got a response from the API'));
}
```

Avec une promesse tenue, `then` produit l'objet, `catch` est sauté, `finally`
affiche le message. Avec une promesse rompue, `then` est sauté, `catch`
produit une erreur vide, `finally` affiche le message.

### Ce qui circule dans la chaîne

- **Une valeur renvoyée** devient la valeur de l'étape suivante.
- **Une promesse renvoyée** fait attendre la chaîne : l'étape suivante reçoit
  sa valeur une fois réglée.
- **Une erreur levée** dans un gestionnaire rompt la chaîne jusqu'au prochain
  `catch`.
- **Un `catch` qui renvoie une valeur** remet la chaîne à l'état tenu :
  l'erreur est prise en charge. C'est pourquoi la tâche 2 *renvoie*
  `new Error()` au lieu de la lever.
- **`finally`** laisse passer la valeur de l'étape précédente sans la
  modifier.

### Renvoyer la chaîne

Le `return promise…` de la tâche 2 permet à l'appelant d'enchaîner à son
tour. Sans lui, la fonction renverrait `undefined` et le résultat serait
perdu.

### Erreurs fréquentes

- Écrire `.then(() => { status: 200 })` : sans parenthèses, la fonction
  renvoie `undefined`.
- Oublier le `return` dans un gestionnaire à bloc : l'étape suivante reçoit
  `undefined`.
- Croire que `finally` reçoit la valeur : il ne reçoit rien.

## Chapitre 5 — Combiner plusieurs promesses

### `Promise.all` : tout ou rien

`Promise.all` reçoit un tableau de promesses et en renvoie une seule. Elle est
tenue quand **toutes** le sont, avec le tableau de leurs valeurs **dans
l'ordre du tableau donné**, quel que soit l'ordre d'arrivée. Elle est rompue
**dès** qu'une promesse l'est, sans attendre les autres. La tâche 3 :

```js
import { uploadPhoto, createUser } from './utils';

export default function handleProfileSignup() {
  return Promise.all([uploadPhoto(), createUser()])
    .then(([photo, user]) => {
      console.log(`${photo.body} ${user.firstName} ${user.lastName}`);
    })
    .catch(() => console.log('Signup system offline'));
}
```

Les deux opérations sont lancées ensemble, puis attendues ensemble.
`Promise.all([])` est tenue tout de suite avec `[]`.

### `Promise.allSettled` : le bilan

`Promise.allSettled` attend que toutes les promesses soient réglées et n'est
**jamais** rompue. Sa valeur décrit chaque résultat :

```js
{ status: 'fulfilled', value: … } // promesse tenue
{ status: 'rejected', reason: … } // promesse rompue
```

La tâche 6 veut une clé `value` dans les deux cas : on transforme chaque
résultat avec `map`.

```js
export default function handleProfileSignup(firstName, lastName, fileName) {
  return Promise.allSettled([signUpUser(firstName, lastName), uploadPhoto(fileName)])
    .then((results) => results.map((result) => ({
      status: result.status,
      value: result.status === 'fulfilled' ? result.value : String(result.reason),
    })));
}
```

L'**opérateur ternaire** `condition ? si_vrai : si_faux` choisit la valeur.
`String(result.reason)` donne `'Error: bob_dylan.jpg cannot be processed'`.

### `Promise.race` : la première réglée

`Promise.race` se règle comme la première promesse qui se règle, tenue ou
rompue. La tâche 7 garde le serveur le plus rapide :

```js
export default function loadBalancer(chinaDownload, USDownload) {
  return Promise.race([chinaDownload, USDownload]);
}
```

Les promesses perdantes continuent de s'exécuter ; leur résultat est
seulement ignoré. `Promise.race([])` reste en attente pour toujours.

### `Promise.any` : le premier succès

`Promise.any` retient la première promesse **tenue** et ignore les échecs.
Elle n'est rompue que si toutes le sont, avec une `AggregateError` qui
regroupe les erreurs. Quand le premier serveur tombe en panne, `race` est
rompue alors qu'`any` attend l'autre.

### Choisir

| Méthode | Tenue quand | Rompue quand |
| --- | --- | --- |
| `Promise.all` | toutes sont tenues | dès qu'une est rompue |
| `Promise.allSettled` | toutes sont réglées | jamais |
| `Promise.race` | la première réglée est tenue | la première réglée est rompue |
| `Promise.any` | la première est tenue | toutes sont rompues |

### Erreurs fréquentes

- Utiliser `Promise.all` quand un échec est attendu : on perd tous les
  résultats.
- Chercher l'erreur dans `value` avec `allSettled` : elle est dans `reason`.
- Lire les minuteries de `7-main.js` à partir de l'appel de `loadBalancer` :
  elles démarrent à la création des promesses.

## Chapitre 6 — Erreurs synchrones : `throw`, `try`, `catch`

### Lever une erreur

`throw` interrompt la fonction sur-le-champ et fait remonter l'erreur vers
l'appelant. Si personne ne l'attrape, le programme s'arrête. La tâche 8 :

```js
export default function divideFunction(numerator, denominator) {
  if (denominator === 0) {
    throw new Error('cannot divide by 0');
  }
  return numerator / denominator;
}
```

JavaScript ne lève rien de lui-même : `10 / 0` vaut `Infinity` et `0 / 0`
vaut `NaN`. Le `throw` arrête le calcul avant qu'une valeur absurde ne se
propage. Pas besoin de `else` : après un `throw`, la fonction est terminée.

### Attraper une erreur

`try` exécute le code risqué, `catch` reçoit l'erreur s'il y en a une,
`finally` s'exécute dans tous les cas. La tâche 9 :

```js
export default function guardrail(mathFunction) {
  const queue = [];
  try {
    queue.push(mathFunction());
  } catch (error) {
    queue.push(String(error));
  } finally {
    queue.push('Guardrail was processed');
  }
  return queue;
}
```

Si `mathFunction()` lève une erreur, le `push` du `try` n'a jamais lieu :
l'exécution saute au `catch`. `finally` s'exécute même après un `return`
placé dans le `try`. `const queue` interdit de réaffecter la variable, pas de
modifier le contenu du tableau.

### Le parallèle avec les promesses

| Code synchrone | Promesse |
| --- | --- |
| `try { … }` | `.then(…)` |
| `catch (error) { … }` | `.catch(…)` |
| `finally { … }` | `.finally(…)` |

### La limite de `try`

Un `try`/`catch` ordinaire n'attrape pas une promesse rompue : l'échec arrive
plus tard, quand le `try` est déjà terminé.

```js
try {
  Promise.reject(new Error('async')); // non attrapée par ce try
} catch (e) { … }
```

Il faut `catch` sur la promesse, ou `await` dans un `try` (chapitre 7).

### Erreurs fréquentes

- Écrire `error.message` à la tâche 9 : l'exemple attend
  `'Error: cannot divide by 0'`, donc `String(error)`.
- Oublier le saut de ligne en fin de fichier : ESLint `eol-last`.
- Croire qu'un `try` protège un appel asynchrone sans `await`.

## Chapitre 7 — `async` et `await`

### La fonction `async`

Le mot-clé `async` devant une fonction lui fait **toujours** renvoyer une
promesse :

```js
async function f() { return 5; }                    // renvoie une promesse tenue avec 5
async function g() { throw new Error('dans async'); } // renvoie une promesse rompue
```

### L'opérateur `await`

À l'intérieur d'une fonction `async`, `await promesse` suspend la fonction
jusqu'au règlement de la promesse :

- tenue, `await` donne sa valeur ;
- rompue, `await` lève son erreur, que `try`/`catch` peut attraper.

Le reste du programme continue pendant la suspension. `await` sur une valeur
qui n'est pas une promesse la donne telle quelle (`await 42` vaut `42`).
Hors d'une fonction `async`, `await` est une erreur de syntaxe :
`SyntaxError: await is only valid in async functions and the top level
bodies of modules`.

### L'exemple de la tâche 7

Le fichier de test s'en sert pour lire le gagnant de chaque course :

```js
const test = async () => {
  console.log(await loadBalancer(promiseUK, promiseFR));
  console.log(await loadBalancer(promiseUKSlow, promiseFR));
};
```

### Réécrire la tâche 3

Le même traitement que la tâche 3, écrit avec `async` et `await`, s'exécute
et passe ESLint :

```js
export default async function handleProfileSignup() {
  try {
    const [photo, user] = await Promise.all([uploadPhoto(), createUser()]);
    console.log(`${photo.body} ${user.firstName} ${user.lastName}`);
  } catch (error) {
    console.log('Signup system offline');
  }
}
```

Le code se lit de haut en bas comme du code synchrone ; `try`/`catch`
remplace `.catch`.

### À la suite ou en parallèle

Deux `await` successifs attendent l'un après l'autre : deux délais de 100 ms
prennent environ 200 ms. `await Promise.all([…])` les attend ensemble :
environ 100 ms. Pour des opérations indépendantes, on lance tout puis on
attend avec `Promise.all`.

### Erreurs fréquentes

- Écrire `await` dans une fonction qui n'est pas `async`.
- Oublier qu'une fonction `async` renvoie une promesse : son appelant doit
  l'attendre à son tour.
- Enchaîner des `await` sur des opérations indépendantes : on perd le
  parallélisme.

## Récapitulatif

| Tâche | Notion | À retenir |
| --- | --- | --- |
| 0 | `new Promise` | L'exécuteur s'exécute tout de suite |
| 1 | `resolve` et `reject` | Rompre avec un `Error`, jamais une chaîne |
| 2 | `then`, `catch`, `finally` | Chaque méthode renvoie une nouvelle promesse |
| 3 | `Promise.all` | Tout ou rien, valeurs dans l'ordre donné |
| 4 | `Promise.resolve` | Promesse tenue sans exécuteur |
| 5 | `Promise.reject` | Promesse rompue sans exécuteur |
| 6 | `Promise.allSettled` | Bilan complet, jamais rompue ; erreur dans `reason` |
| 7 | `Promise.race` | La première réglée l'emporte, même en échec |
| 8 | `throw` | Interrompt la fonction et remonte l'erreur |
| 9 | `try`, `catch`, `finally` | `finally` s'exécute toujours |
| — | `async` et `await` | `async` renvoie une promesse, `await` en lit le résultat |

## Auto-évaluation

### Questions

- Q1. Quels sont les trois états d'une promesse ?
- Q2. Quand l'exécuteur de `new Promise` s'exécute-t-il ?
- Q3. Que devient `reject` appelé après `resolve` ?
- Q4. Pourquoi rompre une promesse avec `new Error(…)` ?
- Q5. Que se passe-t-il, sous Node 20, avec une promesse rompue sans `catch` ?
- Q6. Que renvoie `.then(…)` ?
- Q7. Dans quel état est la chaîne après un `catch` qui renvoie une valeur ?
- Q8. Que fait `Promise.all` si une promesse est rompue ?
- Q9. Différence entre `Promise.race` et `Promise.any` ?
- Q10. Où `Promise.allSettled` range-t-elle l'erreur d'une promesse rompue ?
- Q11. Que vaut `10 / 0` en JavaScript ?
- Q12. Un `try`/`catch` attrape-t-il `Promise.reject(…)` sans `await` ?
- Q13. Que renvoie une fonction `async` qui fait `return 5` ?
- Q14. Pourquoi `await Promise.all([a, b])` plutôt que `await a; await b;` ?

### Réponses

- R1. En attente, tenue, rompue.
- R2. Immédiatement, pendant le `new Promise`.
- R3. Il est ignoré : une promesse réglée ne change plus.
- R4. Pour garder la pile d'appels ; `airbnb-base` l'impose.
- R5. Le programme s'arrête avec l'erreur (depuis Node 15).
- R6. Une nouvelle promesse, dont la valeur est ce que renvoie le
  gestionnaire.
- R7. Tenue : l'erreur est prise en charge.
- R8. Elle est rompue aussitôt, avec cette erreur.
- R9. `race` retient la première réglée, même en échec ; `any` la première
  tenue.
- R10. Dans la clé `reason`.
- R11. `Infinity`, sans erreur.
- R12. Non : l'échec arrive après la fin du `try`.
- R13. Une promesse tenue avec `5`.
- R14. Les deux opérations sont attendues en parallèle, pas l'une après
  l'autre.
