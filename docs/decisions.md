# Décisions

Une ligne par arbitrage : le choix retenu, l'alternative écartée, le motif.

| Choix | Alternative écartée | Motif |
| --- | --- | --- |
| Dépôt `holbertonschool-web_back_end`, dossier `MySQL_Advanced`, fichiers `N-nom.sql` | Nommage propre au projet (kebab-case) | Emplacement imposé par l'énoncé : le correcteur automatique cherche ces chemins exacts. |
| Projets SQL ajoutés au dépôt existant, à côté des projets Python | Dépôt séparé | Dépôt imposé par l'énoncé, déjà publié avec les projets Python du même cursus. |
| Outillage commun (Docker, script, hook, `docs/`) à la racine | Outillage dans `MySQL_Advanced/` | Le dossier du projet ne contient que les livrables notés et leur `README.md`. |
| MySQL 8.0 dans Docker Compose | Installation Homebrew `mysql@8.0` | Version figée, rien d'installé dans macOS, base supprimée et recréée en deux commandes. |
| `MYSQL_DATABASE: holberton` dans `compose.yaml` | Script de création de la base | Base des exemples de l'énoncé, créée automatiquement au premier démarrage. |
| phpMyAdmin sur le port 8081 par défaut | Port 8080 | 8080 est occupé par `holbertonschool-sql_warrior` : les deux projets peuvent tourner en même temps. |
| MySQL sans port publié sur l'hôte | Publier le port 3306 | Tous les accès passent par `docker compose exec` ; aucun service exposé inutilement. |
| phpMyAdmin lié à `127.0.0.1` | Liaison par défaut sur toutes les interfaces | Interface inaccessible depuis le réseau local. |
| `healthcheck` `mysqladmin ping` sur `127.0.0.1`, `depends_on` en `service_healthy` | Attente à durée fixe | Le serveur temporaire d'initialisation n'écoute pas en TCP : l'état sain signale un serveur réellement prêt. |
| Script unique `scripts/run-sql.sh` | Commandes `docker compose exec` tapées à la main | Commande longue et sujette aux erreurs ; le mot de passe est lu dans le conteneur, jamais sur l'hôte. |
| `--default-character-set=utf8mb4` forcé côté client | Jeu de caractères par défaut du client | Le client du conteneur utilise `latin1` par défaut : accents corrompus à l'affichage et à l'insertion. |
| Une fiche aide-mémoire par projet, `docs/cheatsheet-<projet>.md`, et script d'export prenant la source en argument | Fiche unique pour tout le dépôt | Une fiche doit rester courte et imprimable ; mélanger SQL et Python l'alourdirait sans servir la relecture. |
| `.venv/` ignoré par Git, créé avec Python 3.9 (`/usr/bin/python3`), contenant `pycodestyle` 2.5.0 et `pymongo` 4.8.0 | Python système ou plus récent (3.14), relecture du style à l'œil | Versions exigées par les énoncés et lancées par le correcteur ; le Python 3.9 des outils de développement d'Apple est déjà installé ; l'environnement isolé n'ajoute rien au système et ne laisse aucune dépendance dans le dépôt. |
| Fichiers `N-main.py` de l'énoncé présents dans `pagination/` et `NoSQL/` mais ignorés par Git | Fichiers versionnés avec les tâches | L'import `__import__('0-simple_helper_function')` exige le même dossier que la tâche ; le correcteur ne les attend pas et ils ne sont pas des livrables. |
| `Popular_Baby_Names.csv` placé dans `pagination/` et ignoré par Git | Fichier versionné avec le projet | `DATA_FILE` est un chemin relatif lu depuis le dossier courant ; même règle que les dumps SQL : les données Holberton ne sont pas republiées dans un dépôt public. |
| Dumps et scripts de test fournis par les énoncés dans `data/`, ignoré par Git | Dump versionné avec la tâche | Dépôt public : les données Holberton n'ont pas à y être republiées ; copie locale conservée car les liens de téléchargement expirent. |
| Commentaires des fichiers SQL en français | Commentaires en anglais | Langue de la documentation du dépôt ; le correcteur vérifie la présence des commentaires, pas leur langue. |
| Fiche PDF générée par un script Python (bibliothèque standard) et Chrome sans interface | Pandoc ou bibliothèque Python de conversion | Aucune dépendance à installer : le script convertit le sous-ensemble de Markdown de la fiche et Chrome, déjà présent, imprime le HTML en A4. |
| Hook versionné dans `.githooks/`, activé par `core.hooksPath` | Hook local dans `.git/hooks/` | Partagé avec le dépôt ; activation à refaire après chaque clone. |
| Branche unique `main`, commits directs, sans Pull Request ni intégration continue | Branches de fonctionnalité, Pull Requests | Projet scolaire évalué par correcteur automatique : aucune recette séparée à alimenter. |
| MongoDB 4.4 dans Docker Compose (image `mongo:4.4`) | Installation `apt` de l'énoncé, ou image `mongo:latest` | Même méthode que MySQL ; à partir de la 6.0, le shell `mongo` est remplacé par `mongosh`, or le correcteur exécute `cat <fichier> \| mongo`. |
| MongoDB sans authentification | Compte root défini dans `.env` | Le correcteur lance `mongo` sans identifiants : avec l'authentification, les commandes des tâches échoueraient faute de droits. Compensé par la liaison à `127.0.0.1`. |
| Port 27017 de MongoDB publié sur `127.0.0.1` | Aucun port publié, comme MySQL | Les scripts PyMongo s'exécutent sur la machine hôte et les fichiers de test de l'énoncé visent `127.0.0.1:27017`. |
| Pas de script d'exécution pour MongoDB | Script `scripts/run-mongo.sh` calqué sur `run-sql.sh` | `docker compose exec -T mongo mongo < <fichier>` reste courte et n'a aucun mot de passe à injecter. |
| Démarrage ciblé `docker compose up -d --wait mongo` | Démarrage de tous les services | Seul le serveur utile au projet en cours tourne. |
| Cours de fin de projet séparé de la fiche (`docs/course-<projet>.md`), exporté par le même script | Fiche enrichie des explications et des pièges | La fiche reste courte et imprimable pour la relecture ; le cours explique les notions, rappelle les bases et recense les erreurs fréquentes. |
