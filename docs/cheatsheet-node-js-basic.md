# NodeJS Basics — fiche

Une section par notion du projet : ce que c'est, la syntaxe tirée des
tâches, quand s'en servir, et les questions qu'on peut te poser. Le cours
complet est dans `docs/course-node-js-basic.md`.

## Commandes

Depuis `Node_JS_basic/`, sauf mention contraire.

| But | Commande |
| --- | --- |
| Passer sur Node 20 (à chaque nouveau terminal) | `nvm use` |
| Installer les dépendances | `npm ci` |
| Lancer le test d'une tâche | `node 0-main.js` |
| Lancer un serveur (Ctrl+C pour l'arrêter) | `node 5-http.js database.csv` |
| Lancer le serveur complet, avec redémarrage automatique | `npm run dev` |
| Interroger le serveur, depuis un autre terminal | `curl localhost:1245/students` |
| Voir aussi le statut et les en-têtes | `curl -i localhost:1245` |
| Contrôler un fichier ou un dossier avec ESLint | `npm run lint full_server` |
| Régénérer la fiche en PDF (depuis la racine) | `./scripts/build-cheatsheet-pdf.py docs/cheatsheet-node-js-basic.md` |

## Vue d'ensemble des tâches

| Tâche | Fichier | Instruction clé |
| --- | --- | --- |
| 0 | `0-console.js` | `module.exports = displayMessage` |
| 1 | `1-stdin.js` | `process.stdin.on('data', …)` et `.on('end', …)` |
| 2 | `2-read_file.js` | `fs.readFileSync(path, 'utf8')` |
| 3 | `3-read_file_async.js` | `fs.readFile(path, 'utf8', callback)` dans une promesse |
| 4 | `4-http.js` | `http.createServer(…)` et `app.listen(1245)` |
| 5 | `5-http.js` | `request.url` et `process.argv[2]` |
| 6 | `6-http_express.js` | `app.get('/', …)` et `response.send(…)` |
| 7 | `7-http_express.js` | `response.type('text/plain')` |
| 8 | `full_server/` | `express.Router()` et `request.params` |

## Correspondances

| Besoin | Module `http` | Express |
| --- | --- | --- |
| Créer le serveur | `http.createServer(callback)` | `express()` |
| Choisir selon l'adresse | `if (request.url === '/')` | `app.get('/', callback)` |
| Régler le statut | `response.statusCode = 404` | `response.status(404)` |
| Régler le type | `response.setHeader('Content-Type', …)` | `response.type(…)` |
| Répondre | `response.end(texte)` | `response.send(texte)` |
| Adresse inconnue | à écrire soi-même | 404 automatique |

| Besoin | CommonJS (tâches 0 à 7) | ES6 (tâche 8) |
| --- | --- | --- |
| Exporter | `module.exports = f` | `export default f` |
| Importer | `const f = require('./f')` | `import f from './f'` |

## 1. Les modules — tâches 0 et 8

**En bref.** Node.js exécute du JavaScript hors du navigateur. Chaque
fichier est un module : son contenu reste privé tant qu'il n'est pas
exporté.

```js
function displayMessage(message) {
  console.log(message);
}

module.exports = displayMessage;                // la fonction elle-même, sans ()
```

```js
const displayMessage = require('./0-console');  // un de mes fichiers : ./
const fs = require('fs');                       // un module de Node
const express = require('express');             // une bibliothèque de node_modules/
```

**Quand s'en servir.** Dès qu'un fichier utilise du code écrit ailleurs.

**Questions possibles**

- *Quelle différence entre `require` et `import` ?* `require` vient de
  CommonJS, le format d'origine de Node ; `import` vient d'ES6, la norme
  du langage.
- *Pourquoi Babel à la tâche 8 ?* Dans un fichier `.js`, Node 20 attend par
  défaut du CommonJS ; Babel traduit `import` et `export`.

## 2. Le programme et son environnement : `process` — tâches 1 et 5

**En bref.** `process` représente le programme en cours : ce qu'il écrit
(`stdout`), ce qu'il reçoit (`stdin`), ses arguments (`argv`) et les
variables d'environnement (`env`).

```js
process.stdout.write('What is your name?\n');    // write n'ajoute pas de \n

process.stdin.on('data', (data) => {             // à chaque saisie
  process.stdout.write(`Your name is: ${data}`); // data contient déjà le \n
});
process.stdin.on('end', () => { … });            // entrée fermée

const database = process.argv[2] || '';          // node 5-http.js database.csv
const name = process.env.NAME;                   // NAME=Bob node fichier.js
```

**Quand s'en servir.** Pour un programme en ligne de commande, ou pour
régler un programme sans modifier son code.

**Questions possibles**

- *Pourquoi `process.argv[2]` ?* Les positions 0 et 1 sont le chemin de Node
  et celui du fichier lancé.
- *Pourquoi des événements pour `stdin` ?* Node ne se bloque pas en
  attendant la saisie : il exécute le callback quand les données arrivent.
- *Quelle différence entre Ctrl+D et Ctrl+C ?* Ctrl+D ferme l'entrée et
  déclenche `end` ; Ctrl+C interrompt le programme, sans `end`.

## 3. Lire un fichier — tâches 2 et 3

**En bref.** `readFileSync` bloque le programme, puis renvoie le contenu.
`readFile` rend la main aussitôt et appelle un callback quand le fichier est
lu. Une promesse prévient l'appelant de la fin (`then`) ou de l'échec
(`catch`).

```js
try {
  content = fs.readFileSync(path, 'utf8');        // synchrone
} catch (error) {
  throw new Error('Cannot load the database');
}
```

```js
return new Promise((resolve, reject) => {
  fs.readFile(path, 'utf8', (error, content) => { // asynchrone, erreur en premier
    if (error) {
      reject(new Error('Cannot load the database'));
      return;                                     // reject n'arrête pas le callback
    }
    resolve(content);
  });
});
```

```js
const lines = content.split('\n').filter((line) => line.trim() !== ''); // lignes non vides
const students = lines.slice(1);                                        // sans l'en-tête
```

**Quand s'en servir.** Asynchrone par défaut, et toujours dans un serveur.
Synchrone dans un petit script ou au démarrage.

**Questions possibles**

- *Pourquoi éviter `readFileSync` dans un serveur ?* Pendant la lecture, il
  ne répond à personne.
- *Pourquoi `reject` plutôt que `throw` ?* Une erreur levée dans le callback
  de `readFile` n'atteint pas la promesse : le programme planterait.
- *À quoi sert `'utf8'` ?* À recevoir du texte ; sans lui, on reçoit un
  Buffer.

## 4. Un serveur avec le module `http` — tâches 4 et 5

**En bref.** Un serveur reçoit des requêtes et renvoie des réponses : un
code de statut, des en-têtes et un corps. Node exécute le callback de
`createServer` à chaque requête.

```js
const app = http.createServer((request, response) => {
  response.setHeader('Content-Type', 'text/plain');

  if (request.url === '/') {
    response.end('Hello Holberton School!');            // envoie et termine
  } else if (request.url === '/students') {
    response.write('This is the list of our students\n'); // envoie sans terminer
    countStudents(database)
      .then((report) => response.end(report))
      .catch((error) => response.end(error.message));
  } else {
    response.statusCode = 404;                          // 200 par défaut
    response.end('Not found');
  }
});

app.listen(1245);                                       // ouvre le port
```

**Quand s'en servir.** Pour comprendre HTTP, ou pour un serveur minuscule.

**Questions possibles**

- *Pourquoi `response.end` est-il obligatoire ?* Il déclare la réponse
  terminée ; sans lui, le client attend.
- *Qu'est-ce qu'un port ?* Un numéro qui désigne un programme sur une
  machine. Deux serveurs ne peuvent pas écouter sur le même.
- *Pourquoi répondre dans le `then` ?* Le texte n'existe qu'une fois le
  fichier lu : avant, on n'a que la promesse.

## 5. Un serveur avec Express — tâches 6 et 7

**En bref.** Express est une bibliothèque construite sur le module `http`.
On déclare une route par adresse ; Express gère le statut par défaut, les
en-têtes et les adresses inconnues.

```js
const app = express();

app.get('/students', (request, response) => {
  const title = 'This is the list of our students';

  response.type('text/plain');           // avant send ; sinon text/html
  countStudents(database)
    .then((report) => response.send(`${title}\n${report}`))
    .catch((error) => response.send(`${title}\n${error.message}`));
});

app.listen(1245);
```

**Quand s'en servir.** Dès qu'un serveur a plusieurs adresses.

**Questions possibles**

- *Qu'est-ce qu'une route ?* Une méthode HTTP, une adresse et la fonction à
  exécuter.
- *Quelle différence entre `send` et `end` ?* `send`, d'Express, règle aussi
  le type et la taille du contenu ; `end`, de Node, termine seulement.
- *Pourquoi un seul `send` ?* Il termine la réponse : on ne peut plus rien
  y ajouter ensuite.

## 6. Organiser un serveur Express — tâche 8

**En bref.** Chaque fichier a un seul rôle : `server.js` démarre,
`routes/` relie les adresses, `controllers/` prépare les réponses,
`utils.js` lit les données.

```js
// routes/index.js
const router = express.Router();                 // un paquet de routes
router.get('/', AppController.getHomepage);      // sans parenthèses
router.get('/students/:major', StudentsController.getAllStudentsByMajor);

// server.js
app.use(router);                                 // branche toutes les routes
```

```js
// controllers/StudentsController.js
static getAllStudentsByMajor(request, response) {
  const { major } = request.params;              // /students/SWE -> 'SWE'

  if (major !== 'CS' && major !== 'SWE') {
    response.status(500).send('Major parameter must be CS or SWE');
    return;
  }
  // … readDatabase(process.argv[2]), puis then et catch …
}
```

**Quand s'en servir.** Dès qu'un serveur dépasse quelques routes.

**Questions possibles**

- *Pourquoi séparer routes et contrôleurs ?* On retrouve vite ce qu'on
  cherche, et on modifie une réponse sans toucher aux adresses.
- *Pourquoi des méthodes `static` ?* Elles s'appellent sur la classe, sans
  créer d'objet : le contrôleur n'a rien à mémoriser.
- *À quoi servent `babel-node` et Nodemon ?* Le premier traduit `import` et
  `export` ; le second relance le serveur à chaque fichier enregistré.

## Glossaire

- **Asynchrone** : qui se fait en arrière-plan, sans bloquer le programme.
- **`babel-node`** : lance Node en traduisant le code par Babel.
- **Buffer** : suite d'octets bruts, à convertir en texte.
- **Callback** : fonction de rappel, exécutée quand un événement survient.
- **Code de statut** : résultat d'une requête HTTP en un nombre (200, 404, 500).
- **CommonJS** : système de modules d'origine de Node (`require`, `module.exports`).
- **Contrôleur** : code qui reçoit une requête et prépare la réponse.
- **CSV** : fichier texte, une ligne par enregistrement, valeurs séparées par des virgules.
- **En-têtes** : informations sur une requête ou une réponse, comme `Content-Type`.
- **Endpoint** : adresse précise d'un serveur, comme `/students`.
- **Événement** : signal émis par Node, écouté avec `.on(nom, fonction)`.
- **Express** : bibliothèque pour créer des serveurs HTTP avec des routes.
- **`fs`** : module de Node pour lire et écrire des fichiers.
- **HTTP** : protocole du web, fait de requêtes et de réponses.
- **`localhost`** : nom qui désigne sa propre machine.
- **Méthode HTTP** : action demandée par le client, comme `GET` (lire) ou `POST` (envoyer).
- **Module** : fichier dont le contenu est privé tant qu'il n'est pas exporté.
- **Node.js** : programme qui exécute du JavaScript hors du navigateur.
- **Nodemon** : outil qui relance le programme à chaque modification.
- **Paramètre de route** : partie variable d'une adresse, comme `:major`.
- **Port** : numéro qui désigne un programme sur une machine.
- **`process`** : objet global qui représente le programme en cours.
- **`process.argv`** : tableau des mots tapés pour lancer le programme.
- **`process.env`** : objet qui contient les variables d'environnement.
- **Promesse** : résultat à venir, tenu par `resolve` ou rompu par `reject`.
- **Routage** : choix de la réponse selon l'adresse demandée.
- **Route** : association d'une méthode, d'une adresse et d'une fonction.
- **Routeur** : objet Express qui regroupe des routes.
- **`static`** : mot-clé d'une méthode qui appartient à la classe elle-même.
- **STDIN** : entrée standard, canal par lequel un programme reçoit des données.
- **STDOUT** : sortie standard, canal où un programme écrit ses résultats.
- **Synchrone** : qui bloque le programme jusqu'à la fin de l'opération.
- **UTF-8** : encodage qui convertit les octets en caractères.
