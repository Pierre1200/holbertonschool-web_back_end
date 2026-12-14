# NodeJS Basics — fiche

Une section par notion du projet : ce que c'est, la syntaxe tirée des
tâches, quand s'en servir, et les questions qu'on peut te poser.

## Commandes

Depuis `Node_JS_basic/`.

| But | Commande |
| --- | --- |
| Passer sur Node 20 (à chaque nouveau terminal) | `nvm use` |
| Installer les dépendances | `npm ci` |
| Lancer le test d'une tâche | `node 0-main.js` |
| Lancer un serveur (Ctrl+C pour l'arrêter) | `node 4-http.js` |
| Lancer le serveur des étudiants | `node 5-http.js database.csv` |
| Lancer le serveur complet, avec redémarrage automatique | `npm run dev` |
| Interroger le serveur, depuis un autre terminal | `curl localhost:1245` |
| Voir aussi le statut et les en-têtes | `curl -i localhost:1245` |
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

## 3. Lire un fichier de façon synchrone — tâche 2

**En bref.** `fs` est le module de Node pour les fichiers. `readFileSync`
bloque le programme jusqu'à la fin de la lecture, puis renvoie le contenu.
En cas d'échec, il lève une erreur, à attraper avec `try` et `catch`.

```js
const fs = require('fs');                  // module de Node : pas de ./

try {
  content = fs.readFileSync(path, 'utf8'); // renvoie du texte
} catch (error) {
  throw new Error('Cannot load the database');
}

const lines = content.split('\n')          // texte -> tableau de lignes
  .filter((line) => line.trim() !== '');   // retire les lignes vides
const students = lines.slice(1);           // retire l'en-tête
```

**Quand s'en servir.** Dans un petit script ou au démarrage d'un programme.
Pas dans un serveur : pendant la lecture, il ne répond à personne.

**Questions possibles**

- *Que veut dire synchrone ?* Le programme attend la fin de la lecture avant
  de passer à la ligne suivante.
- *À quoi sert `'utf8'` ?* À recevoir du texte ; sans lui, on reçoit un
  Buffer.
- *Comment les prénoms sont-ils groupés par filière ?* Dans un objet : une
  clé par filière, un tableau de prénoms comme valeur.

## 4. Lire un fichier de façon asynchrone — tâche 3

**En bref.** `readFile` lance la lecture et rend la main aussitôt. Node
exécute le callback quand le fichier est lu. Une promesse entoure le tout
pour que l'appelant sache quand c'est fini (`then`) ou raté (`catch`).

```js
return new Promise((resolve, reject) => {
  fs.readFile(path, 'utf8', (error, content) => { // erreur en premier
    if (error) {
      reject(new Error('Cannot load the database'));
      return;                                     // reject n'arrête pas le callback
    }
    // … traitement de content …
    resolve(report.join('\n'));                   // transmet le texte à then
  });
});
```

**Quand s'en servir.** Par défaut en Node, et toujours dans un serveur : il
continue de répondre pendant la lecture.

**Questions possibles**

- *Pourquoi `After!` s'affiche avant les résultats ?* La lecture se fait en
  arrière-plan : la suite du programme s'exécute sans l'attendre.
- *Pourquoi `reject` plutôt que `throw` ?* Une erreur levée dans le callback
  de `readFile` n'atteint pas la promesse : le programme planterait.
- *Qu'est-ce qu'un callback « erreur d'abord » ?* La convention de Node :
  l'erreur en premier argument (`null` si tout va bien), puis le résultat.

## 5. Serveur HTTP avec le module `http` — tâche 4

**En bref.** Un serveur attend des requêtes et renvoie des réponses. Une
réponse contient un code de statut, des en-têtes et un corps. Node exécute
le callback de `createServer` à chaque requête reçue.

```js
const http = require('http');

const app = http.createServer((request, response) => {     // à chaque requête
  response.writeHead(200, { 'Content-Type': 'text/plain' }); // statut, en-têtes
  response.end('Hello Holberton School!');                 // corps, puis fin
});

app.listen(1245);                                          // ouvre le port
```

**Quand s'en servir.** Pour comprendre HTTP ou pour un serveur minuscule.
Dès qu'il y a plusieurs adresses, Express est plus pratique.

**Questions possibles**

- *Que contiennent `request` et `response` ?* `request` décrit la demande
  (adresse dans `request.url`) ; `response` construit la réponse.
- *Pourquoi `response.end` est-il obligatoire ?* Il déclare la réponse
  terminée ; sans lui, le client attend indéfiniment.
- *Qu'est-ce qu'un port ?* Un numéro qui désigne un programme sur une
  machine. Deux serveurs ne peuvent pas écouter sur le même.

## 6. Arguments et routage — tâche 5

**En bref.** `process.argv` contient les mots tapés pour lancer le
programme ; le premier argument est en position 2. Router, c'est choisir la
réponse selon l'adresse, lue dans `request.url`.

```js
const database = process.argv[2] || '';  // node 5-http.js database.csv

if (request.url === '/') {
  response.end('Hello Holberton School!');
} else if (request.url === '/students') {
  response.write('This is the list of our students\n'); // sans terminer
  countStudents(database)
    .then((report) => response.end(report))             // texte du bilan
    .catch((error) => response.end(error.message));     // texte de l'erreur
} else {
  response.statusCode = 404;                            // adresse inconnue
  response.end('Not found');
}
```

**Quand s'en servir.** `process.argv` pour régler un programme sans modifier
son code ; le routage dès qu'un serveur a plusieurs pages.

**Questions possibles**

- *Pourquoi `process.argv[2]` ?* Les positions 0 et 1 sont le chemin de Node
  et celui du fichier lancé.
- *Quelle différence entre `write` et `end` ?* `write` envoie un morceau de
  la réponse ; `end` envoie le dernier et la termine.
- *Pourquoi répondre dans le `then` ?* Le texte n'existe qu'une fois le
  fichier lu : avant, on n'a que la promesse.

## 7. Serveur avec Express — tâche 6

**En bref.** Express est une bibliothèque construite sur le module `http`.
On déclare des routes au lieu d'enchaîner des `if`, et Express gère seul le
statut, les en-têtes et les adresses inconnues (404).

```js
const express = require('express');      // bibliothèque de node_modules/

const app = express();                   // crée l'application

app.get('/', (request, response) => {    // GET sur l'adresse /
  response.send('Hello Holberton School!'); // envoie et termine
});

app.listen(1245);
```

**Quand s'en servir.** Dès qu'un serveur a plusieurs adresses.

**Questions possibles**

- *Qu'apporte Express par rapport à `http` ?* Le routage, des réponses plus
  courtes à écrire et une page 404 automatique.
- *Qu'est-ce qu'une route ?* Une méthode HTTP, une adresse et la fonction à
  exécuter.
- *Quelle différence entre `send` et `end` ?* `send`, d'Express, règle aussi
  le type et la taille du contenu ; `end`, de Node, termine seulement.

## 8. Plusieurs routes avec Express — tâche 7

**En bref.** Une route par adresse, à la place du `if` / `else if`. `type`
règle le `Content-Type` ; `send` envoie une réponse complète, une seule fois
par requête.

```js
app.get('/students', (request, response) => {
  const title = 'This is the list of our students';

  response.type('text/plain');           // avant send ; sinon text/html
  countStudents(database)
    .then((report) => response.send(`${title}\n${report}`))
    .catch((error) => response.send(`${title}\n${error.message}`));
});
```

**Quand s'en servir.** Pour répondre avec un résultat asynchrone : on
assemble tout le texte, puis on l'envoie dans le `then`.

**Questions possibles**

- *Comment Express choisit-il la route ?* Il compare la méthode et l'adresse
  à chaque route, dans l'ordre de déclaration.
- *Pourquoi un seul `send` ?* Il termine la réponse : on ne peut plus rien
  y ajouter ensuite.
- *À quoi sert le `catch` ici ?* À répondre au client quand la base manque ;
  sans lui, l'erreur ferait planter le serveur.

## 9. Organiser un serveur Express — tâche 8

**En bref.** Chaque fichier a un seul rôle : `server.js` démarre,
`routes/` relie les adresses, `controllers/` prépare les réponses,
`utils.js` lit les données. Le code est en ES6, traduit par `babel-node`.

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
  readDatabase(process.argv[2])                  // lu à chaque requête
    .then((fields) => response.status(200).send(`List: ${(fields[major] || []).join(', ')}`))
    .catch(() => response.status(500).send('Cannot load the database'));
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
- **Promesse** : résultat à venir, tenu par `resolve` ou rompu par `reject`.
- **Routage** : choix de la réponse selon l'adresse demandée.
- **Route** : association d'une méthode, d'une adresse et d'une fonction.
- **Routeur** : objet Express qui regroupe des routes.
- **`static`** : mot-clé d'une méthode qui appartient à la classe elle-même.
- **STDIN** : entrée standard, canal par lequel un programme reçoit des données.
- **STDOUT** : sortie standard, canal où un programme écrit ses résultats.
- **Synchrone** : qui bloque le programme jusqu'à la fin de l'opération.
- **UTF-8** : encodage qui convertit les octets en caractères.
