# Holberton School — Web back-end

Projets du cursus back-end, un dossier par projet.

| Dossier | Projet | Langage |
| --- | --- | --- |
| [`python_async_function/`](python_async_function/README.md) | Python - Async | Python 3 |
| [`python_async_comprehension/`](python_async_comprehension/README.md) | Python - Async Comprehension | Python 3 |
| [`MySQL_Advanced/`](MySQL_Advanced/README.md) | MySQL advanced | SQL (MySQL 8.0) |
| [`pagination/`](pagination/README.md) | Pagination | Python 3 |
| [`NoSQL/`](NoSQL/README.md) | NoSQL | MongoDB 4.4, Python 3 |
| [`ES6_basic/`](ES6_basic/README.md) | ES6 basic | JavaScript (Node 20) |
| [`ES6_classes/`](ES6_classes/README.md) | ES6 classes | JavaScript (Node 20) |
| [`ES6_promise/`](ES6_promise/README.md) | ES6 Promises | JavaScript (Node 20) |
| [`Node_JS_basic/`](Node_JS_basic/README.md) | NodeJS Basics | JavaScript (Node 20) |

## Pile technique des projets SQL

| Élément | Version | Rôle |
| --- | --- | --- |
| MySQL | 8.0 (image `mysql:8.0`) | Serveur de base de données |
| phpMyAdmin | 5.2 (image `phpmyadmin:5.2`) | Consultation visuelle des tables |
| Docker Compose | v2 ou plus | Démarrage des deux services |
| `scripts/run-sql.sh` | — | Exécution d'un fichier SQL dans le conteneur |

## Pile technique du projet NoSQL

| Élément | Version | Rôle |
| --- | --- | --- |
| MongoDB | 4.4 (image `mongo:4.4`) | Serveur de base orientée documents, avec le shell `mongo` |
| Docker Compose | v2 ou plus | Démarrage du service `mongo` |

## Structure

```
.
├── compose.yaml            services db (MySQL), pma (phpMyAdmin) et mongo (MongoDB)
├── .env.example            variables attendues, sans valeur
├── .githooks/pre-commit    refuse un commit contenant un secret
├── scripts/run-sql.sh      exécute un fichier SQL dans le conteneur
├── scripts/build-cheatsheet-pdf.py  génère la fiche ou le cours PDF d'un projet
├── docs/
│   ├── decisions.md        arbitrages techniques
│   ├── cheatsheet-<projet>.md  aide-mémoire, une fiche par projet
│   └── course-<projet>.md  cours de fin de projet
└── <projet>/               un dossier par projet, avec son README.md
```

## Installation

Prérequis : Docker Desktop (Docker Engine et Docker Compose) pour les projets
MySQL et NoSQL, `nvm` pour les projets JavaScript (voir
[`ES6_basic/README.md`](ES6_basic/README.md),
[`ES6_classes/README.md`](ES6_classes/README.md),
[`ES6_promise/README.md`](ES6_promise/README.md) et
[`Node_JS_basic/README.md`](Node_JS_basic/README.md)).

1. Activer le hook versionné (une fois par clone) :

   ```bash
   git config core.hooksPath .githooks
   ```

2. Créer le fichier d'environnement, puis y renseigner `MYSQL_ROOT_PASSWORD` :

   ```bash
   cp .env.example .env
   ```

   Une valeur aléatoire convient : `openssl rand -hex 24`.
   `PMA_PORT` est facultatif (8081 par défaut).

3. Créer l'environnement Python des projets Python et NoSQL (Python 3.9,
   version du correcteur) :

   ```bash
   /usr/bin/python3 -m venv .venv
   .venv/bin/python -m pip install pycodestyle==2.5.0 pymongo==4.8.0
   ```

## Lancement

```bash
docker compose up -d --wait
```

`--wait` rend la main une fois MySQL prêt à recevoir des requêtes. La base
`holberton` est créée au premier démarrage.

Démarrer MongoDB seul, pour le projet NoSQL :

```bash
docker compose up -d --wait mongo
```

MongoDB écoute sur `127.0.0.1:27017`, sans authentification : le port n'est
pas joignable depuis le réseau local.

## Commandes

Exécuter un fichier SQL, avec ou sans base sélectionnée :

```bash
./scripts/run-sql.sh <fichier.sql> [base]
```

Exécuter un fichier de commandes MongoDB, comme le correcteur
(`cat <fichier> | mongo`) :

```bash
docker compose exec -T mongo mongo < <fichier>
```

Consulter les tables : <http://127.0.0.1:8081>, utilisateur `root`, mot de
passe défini dans `.env`.

Générer la fiche ou le cours imprimable d'un projet depuis sa source
Markdown (Google Chrome requis ; le PDF porte le nom de la source et n'est
pas versionné) :

```bash
./scripts/build-cheatsheet-pdf.py docs/cheatsheet-nosql.md
```

```bash
./scripts/build-cheatsheet-pdf.py docs/course-nosql.md
```

Arrêter les services en conservant les données :

```bash
docker compose down
```

Tout supprimer, données comprises :

```bash
docker compose down -v
```
