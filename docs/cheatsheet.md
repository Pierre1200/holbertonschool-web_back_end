# Aide-mémoire — SQL et outillage

## Commandes de l'outillage

### `git clone <url>`
Copie un dépôt distant dans un nouveau dossier, avec tout son historique, et
le relie au dépôt d'origine sous le nom `origin`. À utiliser quand le dépôt
existe déjà sur GitHub, à la place de `git init`.

### `git config core.hooksPath .githooks`
Indique à Git où chercher les hooks. Le réglage est local au clone : à refaire
après chaque `git clone`.

### `docker compose up -d --wait`
Démarre les services décrits dans `compose.yaml` en arrière-plan (`-d`,
*detached*). `--wait` attend que chaque service soit sain (`healthy`) avant de
rendre la main. À lancer au début de chaque séance de travail.

### `docker compose ps`
Liste les services du projet, leur état et leurs ports. La colonne `STATUS`
indique `healthy` quand le `healthcheck` réussit. Un port affiché sans flèche
(`3306/tcp`) n'est joignable que depuis le réseau interne de Docker.

### `docker compose config --quiet`
Vérifie la syntaxe de `compose.yaml` et la présence des variables
obligatoires, sans rien démarrer. Aucun message signifie : fichier valide.

### `docker compose exec -T <service> <commande>`
Exécute une commande dans un conteneur déjà démarré. `-T` désactive le
pseudo-terminal, indispensable pour lui envoyer un fichier par `<`.

### `docker compose down` / `docker compose down -v`
Arrête et supprime les conteneurs. Sans `-v`, le volume `db-data` est conservé
et la base retrouvée au prochain démarrage ; avec `-v`, tout est effacé.

### `./scripts/run-sql.sh <fichier.sql> [base]`
Envoie un fichier SQL au client `mysql` du conteneur, en `utf8mb4`.
Le second argument sélectionne la base (équivalent d'un `USE`). Les tâches de
ce projet se lancent avec `holberton`.

## Fonctions natives

## Tournures idiomatiques

### `SHOW DATABASES;`
Liste les bases du serveur. Sert à vérifier qu'une base existe avant de la
sélectionner.

## Pièges
