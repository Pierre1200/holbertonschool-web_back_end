# NodeJS Basics — cours

Ce cours reprend les notions du projet NodeJS Basics dans l'ordre où il faut
les comprendre, avec les exemples des tâches. La fiche
`docs/cheatsheet-node-js-basic.md` en est le résumé à garder sous la main.

## Avant de commencer

**Objectifs du projet.** À la fin, tu dois savoir expliquer sans aide :

- comment exécuter du JavaScript avec Node.js ;
- comment utiliser les modules de Node ;
- comment lire un fichier avec le module prévu pour cela ;
- comment accéder aux arguments et à l'environnement avec `process` ;
- comment créer un petit serveur HTTP avec Node, puis avec Express ;
- comment créer des routes avancées avec Express ;
- comment écrire en ES6 avec `babel-node` ;
- comment développer plus vite avec Nodemon.

**Comment lire ce cours.** Les rappels d'abord, puis les chapitres dans
l'ordre. Chacun se termine par les erreurs fréquentes. Tous les résultats
cités ont été obtenus en exécutant le code avec Node 20.15.1 et
Express 4.22.3. L'auto-évaluation, à la fin, sert à vérifier que tout est
acquis.

## Rappels — les bases à avoir

### Les fonctions de rappel

Une fonction est une valeur : on peut la passer à une autre fonction, qui
l'appellera plus tard. C'est une **fonction de rappel** (*callback*). Tout ce
projet repose dessus : lire une saisie, lire un fichier, répondre à une
requête, c'est toujours « quand cela arrive, exécute ceci ».

```js
process.stdin.on('data', (data) => { … });   // quand une saisie arrive
app.get('/', (request, response) => { … });  // quand on demande l'adresse /
```

On passe la fonction **sans parenthèses**. Avec des parenthèses, on
l'appellerait tout de suite et on passerait son résultat.

### Les promesses

Une promesse représente un résultat à venir. Elle est **tenue** par
`resolve(valeur)`, ce qui déclenche `then`, ou **rompue** par
`reject(erreur)`, ce qui déclenche `catch`. Le cours ES6 Promises détaille
cette notion.

### Les gabarits de chaîne

Entre accents graves, `${…}` est remplacé par une valeur, et `\n` par un
retour à la ligne :

```js
`Number of students: ${students.length}` // 'Number of students: 10'
```

### Les méthodes de texte et de tableau

| Méthode | Ce qu'elle fait | Exemple |
| --- | --- | --- |
| `split` | coupe un texte en tableau | `'a,b'.split(',')` donne `['a', 'b']` |
| `join` | colle un tableau en texte | `['a', 'b'].join(', ')` donne `'a, b'` |
| `trim` | retire les espaces autour | `' a '.trim()` donne `'a'` |
| `filter` | garde les éléments qui passent le test | `lines.filter((l) => l !== '')` |
| `slice(1)` | copie à partir de la position 1 | `['a', 'b'].slice(1)` donne `['b']` |
| `forEach` | exécute une fonction pour chaque élément | `names.forEach((n) => …)` |
| `push` | ajoute un élément à la fin | `names.push('Bob')` |

### Le terminal

- Le **tuyau** (*pipe*, le caractère placé entre deux commandes) branche la
  sortie de la première sur l'entrée de la seconde.
- **Ctrl+C** interrompt un programme. **Ctrl+D** ferme son entrée.
- Un programme se termine avec un **code de sortie** : 0 si tout va bien, un
  autre nombre sinon.

## Chapitre 1 — Node.js

### Ce que c'est

Le JavaScript a été créé pour les pages web. **Node.js** est un programme qui
l'exécute hors du navigateur, dans un terminal ou sur un serveur :

```bash
node 0-main.js
```

Le langage est le même, mais l'environnement change :

| | Navigateur | Node.js |
| --- | --- | --- |
| La page (`window`, `document`) | oui | non, `undefined` |
| Le programme (`process`) | non | oui |
| Les fichiers de la machine (`fs`) | non | oui |
| Créer un serveur (`http`) | non | oui |

### Un seul fil d'exécution

Ton code JavaScript s'exécute sur un seul **fil d'exécution** (*thread*) :
une instruction à la fois. Ce qui prend du temps, comme lire un fichier ou
attendre une requête, est confié au système. Quand c'est prêt, Node exécute
le callback prévu.

La **boucle d'événements** (*event loop*) est le mécanisme qui surveille ces
opérations et lance les callbacks. Deux conséquences :

- un callback ne s'exécute jamais au milieu d'un autre code : il attend que
  le code en cours soit fini ;
- un calcul long bloque tout le reste.

```js
fs.readFile('database.csv', 'utf8', () => console.log('lu'));
// … une boucle qui dure 300 ms …
console.log('boucle finie');
// affiche : boucle finie, puis lu
```

### npm et `package.json`

**npm** (*Node Package Manager*) installe les bibliothèques. `package.json`
les liste et définit des commandes :

| Élément | Rôle |
| --- | --- |
| `dependencies` | bibliothèques utiles au programme (Express) |
| `devDependencies` | outils de développement (ESLint, Mocha, Nodemon) |
| `scripts` | commandes lancées par `npm run …` |
| `package-lock.json` | versions exactes installées |
| `node_modules/` | dossier des bibliothèques, jamais versionné ici |

`npm install` installe et peut modifier `package-lock.json`. `npm ci` installe
exactement ce que ce fichier décrit.

### Erreurs fréquentes

- Utiliser `document` ou `window` dans Node : ils n'existent pas.
- Lancer le projet avec une autre version de Node : `nvm use` est à refaire
  dans chaque nouveau terminal.

## Chapitre 2 — Les modules

### Un fichier, un module

Ce qu'un fichier contient reste privé tant qu'il ne l'exporte pas. La
tâche 0 exporte une fonction :

```js
function displayMessage(message) {
  console.log(message);
}

module.exports = displayMessage;
```

```js
const displayMessage = require('./0-console');

displayMessage('Hello NodeJS!');
```

`require` renvoie exactement ce qui a été placé dans `module.exports`. Si le
fichier n'exporte rien, il renvoie un objet vide, `{}`. C'est pourquoi un
export oublié donne `displayMessage is not a function`.

Un module n'est exécuté **qu'une fois** : les `require` suivants renvoient le
même objet, gardé en mémoire.

### Trois sortes de modules

| Écriture | Ce que Node charge |
| --- | --- |
| `require('./0-console')` | un de tes fichiers, à partir du dossier du fichier courant |
| `require('fs')` | un module livré avec Node |
| `require('express')` | une bibliothèque de `node_modules/` |

Le `./` est donc indispensable pour tes fichiers. Sans lui :
`Cannot find module '0-console'`.

### CommonJS et ES6

Il existe deux systèmes de modules :

| | CommonJS | ES6 |
| --- | --- | --- |
| Origine | Node | la norme du langage |
| Exporter | `module.exports = f` | `export default f` |
| Importer | `const f = require('./f')` | `import f from './f'` |

Par défaut, Node 20 lit un fichier `.js` comme du CommonJS. Y écrire `import`
provoque `Cannot use import statement outside a module`. Deux solutions :

- **traduire** le code avec Babel : c'est le choix de la tâche 8 ;
- **déclarer** le projet en ES6, avec `"type": "module"` dans `package.json`
  ou l'extension `.mjs`. Il faut alors écrire l'extension dans les imports :
  `import f from './f.js'`.

### Erreurs fréquentes

- Exporter `{ displayMessage }` au lieu de `displayMessage` : on reçoit un
  objet, pas la fonction.
- Exporter `displayMessage()` : on exporte le résultat de l'appel.
- Écrire `exports = f` : `require` renvoie toujours `{}`. Il faut
  `module.exports = f`.

## Chapitre 3 — `process` : le programme et son environnement

`process` est un objet disponible partout, sans `require`. Il représente le
programme en cours d'exécution.

### Les trois canaux

| Canal | Rôle | Dans Node |
| --- | --- | --- |
| STDIN (*standard input*) | ce que le programme reçoit | `process.stdin` |
| STDOUT (*standard output*) | ses résultats | `process.stdout`, `console.log` |
| STDERR (*standard error*) | ses erreurs | `process.stderr`, `console.error` |

Séparer résultats et erreurs permet de les rediriger séparément :
`node programme.js 2>/dev/null` masque seulement les erreurs.

`console.log(texte)` ajoute un retour à la ligne ;
`process.stdout.write(texte)` n'ajoute rien.

### Les arguments

`process.argv` est le tableau des mots tapés pour lancer le programme. Avec
`node 5-http.js database.csv` :

| Position | Contenu |
| --- | --- |
| 0 | chemin de Node |
| 1 | chemin de `5-http.js` |
| 2 | `'database.csv'` |

Les arguments sont **toujours du texte** : `node a.js 12` donne `'12'`, pas
`12`. Un argument absent vaut `undefined`.

```js
const database = process.argv[2] || ''; // '' si l'argument manque
```

L'opérateur `||` donne la valeur de gauche si elle est remplie, sinon celle
de droite.

### Les variables d'environnement

Une **variable d'environnement** est un réglage fourni par le système au
programme. Node les range dans l'objet `process.env` :

```bash
NAME=Bob node -p 'process.env.NAME'
```

Cette commande affiche `Bob`. Comme les arguments, ces valeurs sont du texte,
et une variable absente vaut `undefined`. On s'en sert pour ce qui change
d'une machine à l'autre ou doit rester secret : adresse de la base, mot de
passe, port.

### Terminer le programme

Un programme Node s'arrête de lui-même quand il n'a plus rien à faire ni à
attendre. `process.exit(3)` l'arrête tout de suite, avec le code de sortie 3.
Une erreur que personne n'attrape l'arrête avec le code 1.

### Erreurs fréquentes

- Prendre `process.argv[0]` pour le premier argument : c'est le chemin de
  Node. Le premier argument est en position 2.
- Comparer un argument à un nombre avec `===` : `'12' === 12` est faux.

## Chapitre 4 — Les événements et l'entrée standard

### Écouter un événement

Un **événement** est un signal émis par un objet. On s'y abonne avec
`.on(nom, callback)`, et le callback s'exécute à chaque émission :

```js
const EventEmitter = require('events');

const emitter = new EventEmitter();
emitter.on('x', (value) => console.log('reçu', value));
emitter.emit('x', 1); // reçu 1
emitter.emit('x', 2); // reçu 2
```

`EventEmitter` est la classe de Node à l'origine de ce mécanisme.
`process.stdin` en est un : `process.stdin instanceof EventEmitter` vaut
`true`.

### Lire la saisie

La tâche 1 écoute deux événements :

```js
process.stdout.write('Welcome to Holberton School, what is your name?\n');

process.stdin.on('data', (data) => {
  process.stdout.write(`Your name is: ${data}`);
});

process.stdin.on('end', () => {
  process.stdout.write('This important software is now closing\n');
});
```

- `data` se déclenche **à chaque** arrivée de données : deux noms saisis
  l'un après l'autre donnent deux réponses ;
- `end` se déclenche une fois, quand l'entrée est fermée : Ctrl+D au clavier,
  ou fin de la commande placée avant le tuyau.

### Le Buffer

`data` n'est pas un texte mais un **Buffer** : une suite d'octets bruts.
`console.log(data)` affiche `<Buffer 4a 6f 68 6e 0a>` pour `John`. Dans un
gabarit, `${data}` le convertit en texte ; `data.toString()` fait la même
chose. Le dernier octet, `0a`, est le retour à la ligne de la touche Entrée :
il est déjà dans `data`.

### Le processus enfant

Un **processus** est un programme en cours d'exécution. Un programme peut en
lancer un autre : c'est un **processus enfant** (*child process*). Le
correcteur procède ainsi : il lance le programme, lui écrit un nom, ferme son
entrée et lit sa sortie.

```js
const { spawn } = require('child_process');

const child = spawn('node', ['1-stdin.js']);
child.stdout.on('data', (data) => console.log(`${data}`));
child.stdin.write('John\n');
child.stdin.end(); // déclenche 'end' dans 1-stdin.js
```

### Erreurs fréquentes

- Afficher le nom avec `console.log` : une ligne vide apparaît, car `data`
  contient déjà un retour à la ligne.
- N'écouter que `end` : sans écouteur `data`, l'entrée n'est jamais lue et
  `end` ne se déclenche pas.
- Attendre le message de fermeture après Ctrl+C : le programme est
  interrompu, `end` ne se déclenche pas.

## Chapitre 5 — Lire un fichier

### Le module `fs`

`fs` (*file system*) lit et écrit les fichiers. Chaque lecture existe en deux
versions :

| | Synchrone | Asynchrone |
| --- | --- | --- |
| Fonction | `fs.readFileSync(path, 'utf8')` | `fs.readFile(path, 'utf8', callback)` |
| Résultat | valeur renvoyée | second argument du callback |
| Échec | erreur levée | premier argument du callback |
| Pendant la lecture | le programme attend | le programme continue |

`'utf8'` est l'**encodage**, la règle qui convertit les octets en caractères.
Sans lui, on reçoit un Buffer, et `content.split` n'existe pas.

Un chemin comme `database.csv` est cherché dans le dossier **depuis lequel on
lance la commande**, pas dans celui du fichier JavaScript.

### La version synchrone

La tâche 2 lit, et remplace l'erreur de Node par celle de l'énoncé :

```js
let content;

try {
  content = fs.readFileSync(path, 'utf8');
} catch (error) {
  throw new Error('Cannot load the database');
}
```

`content` est déclarée avant le `try` : une variable créée entre ses
accolades n'existe plus après. L'erreur d'origine serait
`ENOENT: no such file or directory` (*Error NO ENTry*, fichier introuvable).

### La version asynchrone

La tâche 3 entoure `readFile` d'une promesse :

```js
return new Promise((resolve, reject) => {
  fs.readFile(path, 'utf8', (error, content) => {
    if (error) {
      reject(new Error('Cannot load the database'));
      return;
    }
    // … traitement de content …
    resolve(report.join('\n'));
  });
});
```

Le callback suit la convention **« erreur d'abord »** : `error` vaut `null`
si tout va bien ; en cas d'échec, `content` vaut `undefined`. D'où le
`return` après `reject` : sans lui, la suite travaillerait sur `undefined`.

Le fichier de test affiche `After!` en premier, alors que c'est sa dernière
ligne : la lecture se fait en arrière-plan.

### Pourquoi l'asynchrone compte dans un serveur

Le fil d'exécution est unique : pendant une opération synchrone, le serveur
ne répond à personne. Mesure faite sur un serveur dont une page prend une
seconde :

| La page lente est | Un autre visiteur attend |
| --- | --- |
| synchrone | 1 003 ms |
| asynchrone | 1 ms |

### Du texte aux données

Un fichier **CSV** (*Comma-Separated Values*) contient une ligne par
enregistrement et des valeurs séparées par des virgules :

```js
const lines = content.split('\n').filter((line) => line.trim() !== '');
const students = lines.slice(1);
```

- `'a\nb\n'.split('\n')` donne `['a', 'b', '']` : le retour à la ligne final
  crée un élément vide, que `filter` retire ;
- `slice(1)` retire l'en-tête.

On range ensuite les prénoms dans un objet, une clé par filière :

```js
const fields = {};
students.forEach((student) => {
  const columns = student.split(',');  // ['Johann', 'Kerbrou', '30', 'CS']
  const firstname = columns[0];
  const field = columns[3];
  if (!fields[field]) {
    fields[field] = [];                // première fois : liste vide
  }
  fields[field].push(firstname);
});
```

`fields[field]` lit la clé dont le **nom est dans la variable** `field`.
`fields.field` chercherait une clé nommée `field`. `Object.entries(fields)`
donne ensuite les paires `[clé, valeur]` à parcourir.

### Erreurs fréquentes

- Lever l'erreur avec `throw` dans le callback de `readFile` : elle n'atteint
  ni la promesse ni un `try` placé autour. Le programme s'arrête.
- Oublier `resolve` : `then` ne s'exécute jamais, sans aucun message.
- Oublier `return` devant `new Promise` :
  `Cannot read properties of undefined (reading 'then')`.
- Attendre une valeur de `fs.readFile(…)` : il renvoie `undefined`, le
  contenu n'est que dans le callback.

## Chapitre 6 — HTTP

### La requête et la réponse

**HTTP** (*HyperText Transfer Protocol*) est le protocole du web, c'est-à-dire
la règle de conversation entre deux programmes. Le **client** (navigateur,
`curl`) envoie une **requête** ; le **serveur** renvoie une **réponse**.

Une requête contient surtout une **méthode** et une **adresse** :

| Méthode | Intention |
| --- | --- |
| `GET` | lire |
| `POST` | envoyer, créer |
| `PUT` | remplacer |
| `DELETE` | supprimer |

Une réponse contient trois parties, visibles avec `curl -i` :

```
HTTP/1.1 200 OK
Content-Type: text/plain

Hello Holberton School!
```

- le **code de statut**, sur la première ligne ;
- les **en-têtes**, une information par ligne ;
- le **corps**, après une ligne vide.

### Les codes de statut

| Famille | Sens | Exemples |
| --- | --- | --- |
| 2xx | réussite | 200 OK, 201 créé |
| 3xx | redirection | 301 déplacé |
| 4xx | erreur du client | 400 requête invalide, 404 introuvable |
| 5xx | erreur du serveur | 500 erreur interne |

La tâche 8 demande un 500 quand la filière n'est ni `CS` ni `SWE`. Dans un
projet réel, on renverrait plutôt un 400 : c'est le client qui se trompe.

### L'adresse et le port

Dans `localhost:1245/students` :

- `localhost` désigne sa propre machine ;
- `1245` est le **port**, le numéro qui désigne un programme sur cette
  machine ;
- `/students` est le **chemin**, la page demandée.

Un port n'accepte qu'un serveur à la fois. En lancer un second donne
`listen EADDRINUSE: address already in use`.

### Erreurs fréquentes

- Lancer `curl` sans avoir démarré le serveur :
  `Failed to connect to localhost port 1245`.
- Oublier un serveur allumé dans un autre terminal : le port reste pris.

## Chapitre 7 — Un serveur avec le module `http`

### Le serveur minimal

La tâche 4 :

```js
const http = require('http');

const app = http.createServer((request, response) => {
  response.writeHead(200, { 'Content-Type': 'text/plain' });
  response.end('Hello Holberton School!');
});

app.listen(1245);
```

- `createServer` fabrique le serveur. Son callback s'exécute à **chaque**
  requête ;
- `listen` ouvre le port. C'est aussi ce qui garde le programme en vie.

### Construire la réponse

| Instruction | Effet |
| --- | --- |
| `response.statusCode = 404` | règle le statut, 200 par défaut |
| `response.setHeader(nom, valeur)` | prépare un en-tête |
| `response.writeHead(statut, en-têtes)` | envoie statut et en-têtes d'un coup |
| `response.write(texte)` | envoie un morceau du corps |
| `response.end(texte)` | envoie le dernier morceau et termine |

L'ordre est imposé : les en-têtes partent avant le corps. Appeler `setHeader`
après `writeHead` donne l'erreur `ERR_HTTP_HEADERS_SENT`.

### Router à la main

**Router**, c'est choisir la réponse selon l'adresse. La tâche 5 compare
`request.url` :

```js
if (request.url === '/') {
  response.end('Hello Holberton School!');
} else if (request.url === '/students') {
  response.write('This is the list of our students\n');
  countStudents(database)
    .then((report) => response.end(report))
    .catch((error) => response.end(error.message));
} else {
  response.statusCode = 404;
  response.end('Not found');
}
```

La réponse à `/students` se termine dans le `then` : avant, le texte n'existe
pas encore. Le `catch` répond aussi quelque chose, sinon le client
attendrait.

`request.url` contient tout ce qui suit le port, y compris ce qui vient après
un `?`. `/students?a=1` n'est donc pas égal à `/students`, et reçoit un 404.

### Erreurs fréquentes

- Oublier `response.end` : le client attend.
- Oublier le `else` : même effet sur une adresse inconnue.
- Écrire `response.end(countStudents(database))` : on passe la promesse au
  lieu du texte, et le serveur s'arrête.
- Modifier le code sans relancer le serveur : Node l'a lu au démarrage.

## Chapitre 8 — Un serveur avec Express

### Ce qu'apporte Express

**Express** est une bibliothèque construite sur le module `http`. La tâche 6 :

```js
const express = require('express');

const app = express();

app.get('/', (request, response) => {
  response.send('Hello Holberton School!');
});

app.listen(1245);
```

`app.get(adresse, callback)` déclare une **route** : une méthode HTTP, une
adresse et une fonction. Une adresse sans route reçoit une page 404
`Cannot GET /…`, sans rien écrire.

### Répondre

| Instruction | Effet |
| --- | --- |
| `response.send(texte)` | envoie en `text/html` et termine |
| `response.send(objet)` ou `response.json(objet)` | envoie en JSON |
| `response.type('text/plain')` | change le type du contenu |
| `response.status(500)` | règle le statut, 200 par défaut |

**JSON** (*JavaScript Object Notation*) est un format de texte qui décrit des
objets ; c'est celui de la plupart des API.

`status` et `type` renvoient `response` : on peut enchaîner
`response.status(500).send('…')`.

### Les paramètres de route

Les deux-points annoncent une partie variable :

```js
app.get('/students/:major', (request, response) => {
  const { major } = request.params; // 'SWE' pour /students/SWE
  …
});
```

Pour `/students/SWE?sort=asc`, Express fournit deux objets :

| Objet | Contenu | Usage |
| --- | --- | --- |
| `request.params` | `{ major: 'SWE' }` | désigner une ressource |
| `request.query` | `{ sort: 'asc' }` | options : tri, filtre, page |

Ces valeurs sont du **texte**, même pour `/num/12`. Elles viennent du
visiteur : il faut toujours les contrôler, comme la tâche 8 le fait pour
`major`.

### L'ordre des routes

Express essaie les routes dans l'ordre de leur déclaration et s'arrête à la
première qui correspond et répond. Si `/students/:major` est déclarée avant
`/students/list`, la seconde n'est jamais atteinte : `list` est pris pour une
filière. On déclare donc les adresses fixes avant les variables.

### Le middleware

Un **middleware** est une fonction exécutée entre la requête et la réponse.
Il reçoit un troisième argument, `next`, qui passe la main à la suite :

```js
app.use((request, response, next) => {
  console.log(request.method, request.url); // GET /students
  next();
});
```

On s'en sert pour ce qui concerne toutes les routes : journal, contrôle
d'accès. `app.use` sert aussi à brancher un routeur (chapitre 9).

### Erreurs fréquentes

- Écrire `const app = express;` : `app.get is not a function`.
- Appeler `send` deux fois, ou `write` puis `send` :
  `Cannot set headers after they are sent to the client`.
- Oublier `return` après un `send` anticipé : le code continue et répond une
  seconde fois.
- Oublier le `catch` d'une promesse : avec Express 4, l'échec arrête tout le
  serveur.

## Chapitre 9 — Organiser un serveur

### Un rôle par fichier

La tâche 8 répartit le serveur de la tâche 7 :

| Fichier | Rôle |
| --- | --- |
| `server.js` | crée l'application et ouvre le port |
| `routes/index.js` | relie chaque adresse à un contrôleur |
| `controllers/` | préparent les réponses |
| `utils.js` | lit la base |

On appelle cela la **séparation des responsabilités** : on sait où chercher,
et une modification ne touche qu'un fichier.

### Le routeur

Un **routeur** regroupe des routes, sans être un serveur :

```js
const router = express.Router();

router.get('/', AppController.getHomepage);
router.get('/students', StudentsController.getAllStudents);
router.get('/students/:major', StudentsController.getAllStudentsByMajor);

export default router;
```

`app.use(router)` branche le tout. Avec un préfixe, `app.use('/api', router)`
place toutes ses routes sous `/api`.

### Les contrôleurs

Un **contrôleur** reçoit la requête et décide de la réponse. Ses méthodes
sont **statiques** : elles appartiennent à la classe, pas à un objet créé par
`new`.

```js
export default class AppController {
  static getHomepage(request, response) {
    response.status(200).send('Hello Holberton School!');
  }
}
```

La route reçoit `AppController.getHomepage` sans parenthèses : Express
appellera la méthode à chaque requête.

### Séparer les données de leur présentation

`readDatabase` transmet un objet, `{ CS: […], SWE: […] }`, et l'erreur
d'origine. Elle ne sait pas comment le résultat sera affiché. C'est ce qui
permet à deux pages différentes de s'en servir.

La méthode du contrôleur met en forme, après un tri sans tenir compte des
majuscules :

```js
const names = Object.keys(fields)
  .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
```

Sans fonction de comparaison, `sort` place les majuscules avant les
minuscules : `Bio, SWE, art` au lieu de `art, Bio, SWE`.

### Lire l'argument à chaque requête

Le contrôleur lit `process.argv[2]` dans la méthode, pas en haut du fichier.
Les tests chargent le serveur une fois, puis changent de base entre deux
requêtes : une valeur lue au chargement resterait figée.

### Babel

**Babel** traduit du JavaScript moderne en une version comprise par
l'environnement visé. `babel-node` traduit et exécute en une étape. Le projet
utilise Babel 6, dont les réglages viennent de deux endroits :

- l'option `--presets babel-preset-env` de la commande `npm run dev` ;
- le fichier `.babelrc`, utilisé par les tests avec Mocha.

`babel.config.js`, fourni par l'énoncé, est le format de Babel 7 : Babel 6
l'ignore.

### Nodemon

Node lit le code au démarrage : chaque modification demande de relancer le
serveur. **Nodemon** surveille les fichiers et le fait à ta place :

```bash
npm run dev
```

Après chaque enregistrement, il affiche `restarting due to changes...`.

### Erreurs fréquentes

- Écrire `AppController.getHomepage()` dans une route : la méthode s'exécute
  au démarrage, sans `response`.
- Oublier `static` : `AppController.getHomepage` vaut `undefined`.
- Oublier `app.use(router)` : toutes les adresses répondent 404.
- Lancer `node full_server/server.js` : sans Babel, `import` est refusé.

## Chapitre 10 — Et dans un projet d'aujourd'hui

Le sujet impose des versions anciennes. Les notions restent les mêmes, les
outils ont changé :

| Dans ce projet | Équivalent actuel | Intérêt |
| --- | --- | --- |
| `require` et Babel 6 | `"type": "module"` et `import` | plus de traduction |
| Nodemon | `node --watch` | intégré à Node |
| Mocha et Chai | `node --test` | intégré à Node |
| `request` (abandonné) | `fetch` | intégré à Node |
| promesse autour de `readFile` | `fs.promises.readFile` | renvoie déjà une promesse |
| Express 4 | Express 5 | gère l'échec des routes `async` |

Ces outils intégrés existent déjà dans Node 20. Avec Express 5, une route
`async` qui échoue répond 500 ; avec Express 4, elle arrête le serveur.

Une lecture de fichier écrite avec `async` et `await`, qui affiche le nombre
de lignes non vides :

```js
async function countLines(path) {
  try {
    const content = await fs.promises.readFile(path, 'utf8');
    console.log(content.split('\n').filter((line) => line.trim() !== '').length);
  } catch (error) {
    console.log('Cannot load the database');
  }
}
```

Le code se lit de haut en bas, et `try`/`catch` fonctionne de nouveau.

## Récapitulatif

| Tâche | Notion | À retenir |
| --- | --- | --- |
| 0 | `module.exports` et `require` | On exporte la fonction, pas son résultat |
| 1 | `process.stdin` | `data` à chaque saisie, `end` à la fermeture |
| 2 | `readFileSync` | Simple, mais bloque le programme |
| 3 | `readFile` et promesse | Erreur en premier ; `reject`, jamais `throw` |
| 4 | `http.createServer` | Toujours terminer par `response.end` |
| 5 | `request.url` et `process.argv` | Premier argument en position 2 |
| 6 | Express | Une route par adresse, 404 automatique |
| 7 | `type` et `send` | Un seul `send` par requête |
| 8 | Routeur et contrôleurs | Un rôle par fichier |
| — | `process.env` | Réglages et secrets, hors du code |

## Auto-évaluation

### Questions

- Q1. Quelle différence entre Node.js et un navigateur ?
- Q2. Que renvoie `require` sur un fichier qui n'exporte rien ?
- Q3. Pourquoi écrire `./` dans `require('./0-console')` ?
- Q4. Que contient `process.argv[2]` avec `node a.js 12` ?
- Q5. Comment lire une variable d'environnement `PORT` ?
- Q6. Quand l'événement `end` de `process.stdin` se déclenche-t-il ?
- Q7. Pourquoi éviter `readFileSync` dans un serveur ?
- Q8. Que signifie « erreur d'abord » pour un callback ?
- Q9. Quelles sont les trois parties d'une réponse HTTP ?
- Q10. Que se passe-t-il si on oublie `response.end` ?
- Q11. Qu'est-ce qu'une route dans Express ?
- Q12. Que vaut `request.params` pour `/students/SWE` avec la route
  `/students/:major` ?
- Q13. Pourquoi déclarer `/students/list` avant `/students/:major` ?
- Q14. Quel est le rôle d'un contrôleur ?
- Q15. À quoi servent `babel-node` et Nodemon ?

### Réponses

- R1. Node exécute JavaScript hors d'une page : pas de `document`, mais un
  accès aux fichiers, au programme et au réseau.
- R2. Un objet vide, `{}`.
- R3. Pour désigner un de ses fichiers ; sans lui, Node cherche un module
  livré ou une bibliothèque installée.
- R4. Le texte `'12'`.
- R5. Avec `process.env.PORT` ; la valeur est du texte.
- R6. Quand l'entrée est fermée : Ctrl+D, ou fin du tuyau.
- R7. Il bloque le seul fil d'exécution : personne n'est servi pendant la
  lecture.
- R8. Le premier argument est l'erreur, `null` si tout va bien ; le résultat
  vient en second.
- R9. Le code de statut, les en-têtes et le corps.
- R10. Le client attend une réponse qui ne se termine pas.
- R11. Une méthode HTTP, une adresse et la fonction à exécuter.
- R12. `{ major: 'SWE' }`.
- R13. Express s'arrête à la première route qui correspond : `list` serait
  pris pour une filière.
- R14. Recevoir la requête et préparer la réponse.
- R15. `babel-node` traduit et exécute le code ES6 ; Nodemon relance le
  serveur à chaque modification.
