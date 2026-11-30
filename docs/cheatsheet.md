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

### `CREATE TABLE IF NOT EXISTS <table> (...)`
Crée la table, ou ne fait rien si une table de ce nom existe déjà : simple
avertissement, pas d'erreur. Rend un script rejouable sans échec.

### Contraintes de colonne
```sql
id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
email VARCHAR(255) NOT NULL UNIQUE
```
- `INT` : entier sur 4 octets. `VARCHAR(n)` : texte de `n` caractères au plus,
  seule la longueur utilisée est stockée.
- `NOT NULL` : valeur obligatoire.
- `AUTO_INCREMENT` : MySQL attribue le numéro suivant si l'`INSERT` n'en donne
  pas.
- `PRIMARY KEY` : identifiant unique de la ligne, une seule par table,
  implicitement `NOT NULL`.
- `UNIQUE` : refuse les doublons (erreur 1062) ; MySQL crée un index pour
  cela. À placer dans le schéma pour qu'une règle métier tienne même si
  l'application a un bug.

### `SHOW CREATE TABLE <table>\G`
Affiche l'instruction complète qui recréerait la table, avec les valeurs par
défaut ajoutées par MySQL (moteur, jeu de caractères, nom des index). `\G`
présente le résultat en fiche verticale, plus lisible qu'un tableau.

### `DROP TABLE <table>;` / `DROP DATABASE <base>;`
Supprime la table ou la base, données comprises, sans retour arrière. Sert à
repartir d'une base vide entre deux essais.

## Pièges

### « Exécutable sur n'importe quelle base »
Ni `USE <base>;` ni préfixe `<base>.<table>` dans le fichier : la base est
choisie par la commande (`./scripts/run-sql.sh <fichier> <base>`).

### `IF NOT EXISTS` ne compare pas la structure
Si une table du même nom existe déjà, même avec d'autres colonnes, la
création est sautée sans erreur. Supprimer la table de l'essai précédent
avant de tester une tâche qui la recrée.

### Nom de la clé dans l'erreur 1062
L'énoncé affiche `for key 'email'` ; MySQL 8.0.46 affiche
`for key 'users.email'`. Depuis 8.0.19, le message préfixe la clé par le nom
de la table. Même erreur, même contrainte.

### Un `INSERT` refusé consomme un numéro
Après le doublon refusé, `AUTO_INCREMENT` vaut 4 alors que la table n'a que
deux lignes : le numéro 3 a été réservé puis perdu. Les identifiants ne sont
pas garantis consécutifs.
