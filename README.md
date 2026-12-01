# Holberton School — Web back-end

Projets du cursus back-end, un dossier par projet.

| Dossier | Projet | Langage |
| --- | --- | --- |
| [`python_async_function/`](python_async_function/README.md) | Python - Async | Python 3 |
| [`python_async_comprehension/`](python_async_comprehension/README.md) | Python - Async Comprehension | Python 3 |
| [`MySQL_Advanced/`](MySQL_Advanced/README.md) | MySQL advanced | SQL (MySQL 8.0) |
| [`pagination/`](pagination/README.md) | Pagination | Python 3 |

## Pile technique des projets SQL

| Élément | Version | Rôle |
| --- | --- | --- |
| MySQL | 8.0 (image `mysql:8.0`) | Serveur de base de données |
| phpMyAdmin | 5.2 (image `phpmyadmin:5.2`) | Consultation visuelle des tables |
| Docker Compose | v2 ou plus | Démarrage des deux services |
| `scripts/run-sql.sh` | — | Exécution d'un fichier SQL dans le conteneur |

## Structure

```
.
├── compose.yaml            services db (MySQL) et pma (phpMyAdmin)
├── .env.example            variables attendues, sans valeur
├── .githooks/pre-commit    refuse un commit contenant un secret
├── scripts/run-sql.sh      exécute un fichier SQL dans le conteneur
├── scripts/build-cheatsheet-pdf.py  génère la fiche PDF d'un projet
├── docs/
│   ├── decisions.md        arbitrages techniques
│   └── cheatsheet-<projet>.md  aide-mémoire, une fiche par projet
└── <projet>/               un dossier par projet, avec son README.md
```

## Installation

Prérequis : Docker Desktop (Docker Engine et Docker Compose).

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

## Lancement

```bash
docker compose up -d --wait
```

`--wait` rend la main une fois MySQL prêt à recevoir des requêtes. La base
`holberton` est créée au premier démarrage.

## Commandes

Exécuter un fichier SQL, avec ou sans base sélectionnée :

```bash
./scripts/run-sql.sh <fichier.sql> [base]
```

Consulter les tables : <http://127.0.0.1:8081>, utilisateur `root`, mot de
passe défini dans `.env`.

Générer la fiche imprimable d'un projet depuis sa source Markdown (Google
Chrome requis ; le PDF porte le nom de la source et n'est pas versionné) :

```bash
./scripts/build-cheatsheet-pdf.py docs/cheatsheet-pagination.md
```

Arrêter les services en conservant les données :

```bash
docker compose down
```

Tout supprimer, données comprises :

```bash
docker compose down -v
```
