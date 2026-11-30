# Aide-mémoire — SQL et outillage

Projet MySQL advanced. Lecture conseillée dans l'ordre :

1. **Commandes de l'outillage** : Git, Docker, script d'exécution.
2. **Fonctions natives** : fonctions fournies par MySQL.
3. **Tournures idiomatiques**, par thème : tables, requêtes, sous-requêtes,
   programmation, déclencheurs, procédures et fonctions, vues, index.
4. **Pièges**, par thème : chacun a été rencontré ou reproduit.
5. **Questions de révision** au format Kahoot, puis leur **corrigé**.
6. **Index des termes** : chaque terme défini en une ligne.

## Commandes de l'outillage

### Git

#### `git clone <url>`
Copie un dépôt distant dans un nouveau dossier, avec tout son historique, et
le relie au dépôt d'origine sous le nom `origin`. À utiliser quand le dépôt
existe déjà sur GitHub, à la place de `git init`.

#### `git config core.hooksPath .githooks`
Indique à Git où chercher les hooks (scripts lancés automatiquement, ici
avant chaque commit). Le réglage est local au clone : à refaire après chaque
`git clone`.

### Docker Compose

#### `docker compose up -d --wait`
Démarre les services décrits dans `compose.yaml` en arrière-plan (`-d`,
*detached*). `--wait` attend que chaque service soit sain (`healthy`) avant de
rendre la main. À lancer au début de chaque séance de travail.

#### `docker compose ps`
Liste les services du projet, leur état et leurs ports. La colonne `STATUS`
indique `healthy` quand le `healthcheck` réussit. Un port affiché sans flèche
(`3306/tcp`) n'est joignable que depuis le réseau interne de Docker.

#### `docker compose config --quiet`
Vérifie la syntaxe de `compose.yaml` et la présence des variables
obligatoires, sans rien démarrer. Aucun message signifie : fichier valide.

#### `docker compose exec -T <service> <commande>`
Exécute une commande dans un conteneur déjà démarré. `-T` désactive le
pseudo-terminal, indispensable pour lui envoyer un fichier par `<`.

#### `docker compose down` / `docker compose down -v`
Arrête et supprime les conteneurs. Sans `-v`, le volume `db-data` est conservé
et la base retrouvée au prochain démarrage ; avec `-v`, tout est effacé.

### Exécuter du SQL

#### `./scripts/run-sql.sh <fichier.sql> [base]`
Envoie un fichier SQL au client `mysql` du conteneur, en `utf8mb4`.
Le second argument sélectionne la base (équivalent d'un `USE`). Les tâches de
ce projet se lancent avec `holberton`.

#### Importer un dump
```bash
./scripts/run-sql.sh data/metal_bands.sql holberton
```
Un dump est un fichier SQL qui recrée une table et ses données. Le lire
avant de l'exécuter : il commence souvent par `DROP TABLE IF EXISTS`.

### Fichiers

#### `curl -sSf -o <fichier> '<url>'`
Télécharge une URL dans un fichier. `-s` sans barre de progression, `-S`
affiche quand même les erreurs, `-f` échoue sur une erreur HTTP au lieu
d'enregistrer la page d'erreur. URL entre apostrophes : elle contient des `&`.

#### `unzip -l <archive>` / `unzip -q -n <archive> -d <dossier>`
`-l` liste le contenu sans rien extraire : à faire avant d'extraire.
`-d` choisit le dossier de destination, `-n` n'écrase aucun fichier existant,
`-q` n'affiche pas la liste des fichiers.

#### `tail -c1 <fichier> | xxd`
Affiche le dernier octet du fichier en hexadécimal. `0a` : le fichier se
termine par un saut de ligne, comme l'exige l'énoncé.

## Fonctions natives

### Agrégation

Une fonction d'agrégation résume plusieurs lignes en une seule valeur : sur
chaque groupe d'un `GROUP BY`, ou sur toutes les lignes filtrées.

#### `COUNT(*)` / `COUNT(<colonne>)`
Compte les lignes. `COUNT(*)` les compte toutes ; `COUNT(<colonne>)` ignore
celles où la colonne vaut `NULL` (vérifié : 2 lignes, dont une `NULL`,
donnent 2 et 1).

#### `SUM(<colonne>)`
Additionne la colonne. Ignore les `NULL`.

#### `AVG(<colonne>)`
Moyenne de la colonne. Ignore les `NULL` ; sur zéro ligne, renvoie `NULL`
(pas 0). Résultat décimal : `(80 + 96 + 75) / 3` donne `83.6667` dans une
colonne `FLOAT`.

### Valeurs manquantes

#### `IFNULL(<valeur>, <remplacement>)`
Renvoie `<valeur>`, ou `<remplacement>` si elle vaut `NULL`.
`IFNULL(split, 2024)` : un groupe sans date de séparation est compté actif
jusqu'en 2024. `COALESCE(a, b, c)` fait de même avec plus de deux valeurs.

### Dates

#### `CURDATE()` / `YEAR(<date>)`
`CURDATE()` renvoie la date du jour, `YEAR()` en extrait l'année. Varie selon
le jour d'exécution : à proscrire quand l'énoncé fixe une année.

#### `SUBDATE(<date>, INTERVAL <n> <unité>)` / `ADDDATE(...)`
Recule ou avance une date : `SUBDATE(CURDATE(), INTERVAL 1 MONTH)` donne la
date d'il y a un mois. Unités : `DAY`, `WEEK`, `MONTH`, `YEAR`… Un mois
calendaire, pas 30 jours ; ramené au dernier jour valide (31 mars moins un
mois = 28 février). `ADDDATE(d, INTERVAL -2 MONTH)` recule aussi.

#### `NOW(6)` / `TIMESTAMPDIFF(<unité>, <début>, <fin>)`
`NOW(6)` : date et heure actuelles, à la microseconde (6 décimales).
`TIMESTAMPDIFF` : écart entre deux instants dans l'unité demandée
(`MICROSECOND`, `SECOND`, `DAY`…). Utilisés pour chronométrer une requête.

### Identifiants

#### `LAST_INSERT_ID()`
Renvoie le dernier numéro `AUTO_INCREMENT` attribué par la connexion en
cours (vérifié : 3 après l'insertion d'un troisième projet ; 0 si aucune
insertion n'a encore eu lieu). Les scripts d'initialisation l'utilisent pour
mémoriser l'`id` d'une ligne qu'ils viennent de créer.

## Tournures idiomatiques

### Explorer le serveur

#### `SHOW DATABASES;` / `SHOW TABLES;`
Listent les bases du serveur, puis les tables de la base sélectionnée.

#### `SHOW CREATE TABLE <table>\G`
Affiche l'instruction complète qui recréerait la table, avec les valeurs par
défaut ajoutées par MySQL (moteur, jeu de caractères, nom des index). `\G`
présente le résultat en fiche verticale, plus lisible qu'un tableau.

#### `SELECT @@sql_mode;`
Affiche les modes actifs du serveur. `STRICT_TRANS_TABLES` (actif par défaut
en 8.0) transforme en erreur une valeur invalide, au lieu de l'enregistrer
dégradée avec un simple avertissement.

#### `DROP TABLE <table>;` / `DROP DATABASE <base>;`
Supprime la table ou la base, données comprises, sans retour arrière. Sert à
repartir d'une base vide entre deux essais.

### Créer une table et ses contraintes

#### `CREATE TABLE IF NOT EXISTS <table> (...)`
Crée la table, ou ne fait rien si une table de ce nom existe déjà : simple
avertissement, pas d'erreur. Rend un script rejouable sans échec.

#### Types de colonnes rencontrés
| Type | Contenu |
| --- | --- |
| `INT` | Entier sur 4 octets, signé : accepte les négatifs |
| `VARCHAR(n)` | Texte de `n` caractères au plus ; seule la longueur utilisée est stockée |
| `FLOAT` | Nombre à virgule flottante : affiche les décimales utiles (`0.8`, `0.666667`) |
| `DECIMAL(p, s)` | Nombre décimal exact, `s` chiffres après la virgule, toujours affichés |
| `BOOLEAN` | Alias de `TINYINT(1)` (vérifié) : 0 pour faux, 1 pour vrai |
| `DATE` | Date seule (`2026-11-30`) |
| `YEAR` | Année ; se soustrait comme un nombre |
| `ENUM(...)` | Une valeur parmi une liste fermée |

#### Contraintes de colonne
```sql
id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
email VARCHAR(255) NOT NULL UNIQUE
```
- `NOT NULL` : valeur obligatoire.
- `AUTO_INCREMENT` : MySQL attribue le numéro suivant si l'`INSERT` n'en donne
  pas.
- `PRIMARY KEY` : identifiant unique de la ligne, une seule par table,
  implicitement `NOT NULL`.
- `UNIQUE` : refuse les doublons (erreur 1062) ; MySQL crée un index pour
  cela. À placer dans le schéma pour qu'une règle métier tienne même si
  l'application a un bug.

#### `ENUM('A', 'B', 'C')` avec `DEFAULT`
```sql
country ENUM('US', 'CO', 'TN') NOT NULL DEFAULT 'US'
```
Limite la colonne à une liste fermée de valeurs ; MySQL stocke le numéro de
la valeur, sur 1 octet. `DEFAULT` donne la valeur prise quand l'`INSERT` omet
la colonne. Sans `DEFAULT`, une colonne `ENUM ... NOT NULL` prend
implicitement le premier élément : l'écrire rend la règle lisible dans le
schéma.

#### Clé étrangère
```sql
CONSTRAINT fk_user_id FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
```
Lien entre deux tables : `corrections.user_id` doit exister dans
`users.id`, sinon l'insertion est refusée (erreur 1452, vérifié).
`ON DELETE CASCADE` : supprimer un élève supprime ses corrections (vérifié :
4 corrections, 2 après suppression de Bob). Dans un `CREATE TABLE`,
`KEY <nom> (<colonne>)` déclare un index ordinaire.

### Interroger

#### Ordre d'évaluation d'une requête
`FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`.
Un alias défini dans le `SELECT` est donc utilisable dans `ORDER BY`, pas
dans `WHERE`.

#### Agréger et classer
```sql
SELECT origin, SUM(fans) AS nb_fans
FROM metal_bands
GROUP BY origin
ORDER BY nb_fans DESC;
```
| Ligne | Rôle |
| --- | --- |
| `SELECT origin, SUM(fans) AS nb_fans` | Une colonne par pays, une colonne calculée nommée `nb_fans` |
| `FROM metal_bands` | Table lue |
| `GROUP BY origin` | Une ligne de résultat par valeur distincte de `origin` |
| `ORDER BY nb_fans DESC` | Du plus grand total au plus petit (`ASC`, croissant, par défaut) |

#### Calcul dans le `SELECT`
```sql
SELECT band_name, IFNULL(split, 2024) - formed AS lifespan
```
Une colonne de résultat peut être une expression ; `AS` lui donne son nom.

#### `LIKE '%motif%'`
Filtre texte : `%` remplace n'importe quelle suite de caractères (même
vide), `_` exactement un caractère. `'%Glam rock%'` : contient « Glam rock »
n'importe où, utile pour une liste stockée dans une seule colonne.
Insensible à la casse avec les collations par défaut (`utf8mb4_0900_ai_ci`).

#### `IS NULL` / `IS NOT NULL`
Seule façon de tester l'absence de valeur (`= NULL` ne vaut jamais vrai).

#### `AND`, `OR` et parenthèses
`AND` est évalué avant `OR`, comme la multiplication avant l'addition.
Parenthéser tout `OR` combiné à un `AND` :
`WHERE score < 80 AND (last_meeting IS NULL OR last_meeting < ...)`.

#### Jointure (`JOIN ... ON`)
```sql
FROM corrections
JOIN projects ON projects.id = corrections.project_id
```
Colle à chaque ligne de `corrections` la ligne de `projects` dont l'`id`
correspond (la clé étrangère). Les colonnes des deux tables deviennent
utilisables ensemble, ici la note et le poids du projet.

#### Moyenne pondérée
```sql
SUM(corrections.score * projects.weight) / SUM(projects.weight)
```
Chaque note compte autant de fois que son poids : somme des notes × poids,
divisée par la somme des poids. Jeanne : (91 × 1 + 73 × 2) / 3 = 79.

### Sous-requêtes

#### Sous-requête scalaire
```sql
UPDATE users
SET average_score = (
    SELECT AVG(score) FROM corrections WHERE corrections.user_id = user_id
)
WHERE id = user_id;
```
Requête entre parenthèses qui renvoie une seule valeur : s'utilise comme un
nombre. Calcul et écriture en une instruction, sans variable.

#### Sous-requête corrélée
```sql
UPDATE users
SET average_score = (
    SELECT SUM(corrections.score * projects.weight) / SUM(projects.weight)
    FROM corrections
    JOIN projects ON projects.id = corrections.project_id
    WHERE corrections.user_id = users.id
);
```
La sous-requête cite la ligne en cours de la requête englobante
(`users.id`) : MySQL la réévalue pour chaque ligne. Un `UPDATE` sans
`WHERE` modifie toutes les lignes ; ici, chaque élève reçoit sa moyenne.

#### `EXISTS (SELECT 1 FROM ... WHERE ...)`
Vrai si la sous-requête renvoie au moins une ligne. `SELECT 1` suffit, seule
la présence d'une ligne compte. `IF NOT EXISTS (...) THEN` sert à « créer si
absent ».

#### `<table>.<colonne>`
Nom préfixé par sa table : désigne toujours la colonne, jamais une variable,
un paramètre ou la colonne homonyme d'une autre table.

### Programmer dans la base

#### `DELIMITER $$` ... `DELIMITER ;`
Commande du client `mysql`, jamais envoyée au serveur : change le marqueur
de fin d'instruction. Indispensable dès qu'un corps `BEGIN ... END` contient
des `;`, sinon le client coupe le `CREATE` au premier `;`. Terminer le bloc
par `END$$`, puis rétablir `DELIMITER ;`.

#### `BEGIN ... END`
Bloc de plusieurs instructions : corps d'un déclencheur, d'une procédure ou
d'une fonction.

#### `IF <condition> THEN ... END IF;`
Condition, utilisable seulement dans un bloc `BEGIN ... END`. Variantes :
`ELSEIF <condition> THEN`, `ELSE`.

#### `DECLARE <variable> <type>;`
Variable locale : n'existe que pendant l'exécution du bloc ; vaut `NULL`
tant qu'on ne lui a rien affecté. Toujours en tête du `BEGIN`.

#### `SET @<variable> = <valeur>;`
Variable de session, préfixée par `@` : dure jusqu'à la fin de la connexion,
sans déclaration. Jamais affectée, elle vaut `NULL` (vérifié). Les scripts
d'initialisation s'en servent (`SET @user_bob = LAST_INSERT_ID();`).

#### `SELECT <colonne> INTO <variable> FROM ...`
Range le résultat dans une variable au lieu de l'afficher. La requête doit
renvoyer une seule ligne (sinon erreur 1172).

### Déclencheurs

#### Déclencheur `AFTER`
```sql
CREATE TRIGGER update_stock_after_order
AFTER INSERT ON orders
FOR EACH ROW
UPDATE items SET quantity = quantity - NEW.number WHERE name = NEW.item_name;
```
| Ligne | Rôle |
| --- | --- |
| `CREATE TRIGGER update_stock_after_order` | Nom libre du déclencheur |
| `AFTER INSERT ON orders` | Après chaque insertion dans `orders`, donc seulement si elle a réussi |
| `FOR EACH ROW` | Une exécution par ligne insérée |
| `UPDATE items ... NEW.number ... NEW.item_name` | Corps : `NEW` est la ligne qui vient d'être insérée |

SQL exécuté par MySQL lui-même à chaque événement déclaré (`INSERT`,
`UPDATE` ou `DELETE`) sur la table. `OLD` : la ligne avant modification ou
suppression. L'écriture et le déclencheur forment une seule opération : si
l'un échoue, tout est annulé. Corps d'une seule instruction : pas besoin de
`DELIMITER`.

#### Déclencheur `BEFORE` qui corrige la ligne
```sql
DELIMITER $$
CREATE TRIGGER reset_valid_email
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    IF NEW.email <> OLD.email THEN
        SET NEW.valid_email = 0;
    END IF;
END$$
DELIMITER ;
```
`BEFORE` : s'exécute avant l'écriture, `SET NEW.<colonne>` modifie la ligne
qui va être enregistrée. Comparer `OLD` et `NEW` détecte un vrai changement :
réécrire la même valeur ne déclenche rien. `<>` : « différent de ».

#### `SHOW TRIGGERS\G`
Liste les déclencheurs de la base : nom, événement, moment, table, corps.

### Procédures et fonctions

#### Procédure stockée
```sql
DROP PROCEDURE IF EXISTS AddBonus;
DELIMITER $$
CREATE PROCEDURE AddBonus(IN user_id INT, IN project_name VARCHAR(255), IN score INT)
BEGIN
    DECLARE found_project_id INT;

    IF NOT EXISTS (SELECT 1 FROM projects WHERE name = project_name) THEN
        INSERT INTO projects (name) VALUES (project_name);
    END IF;

    SELECT id INTO found_project_id FROM projects WHERE name = project_name;

    INSERT INTO corrections (user_id, project_id, score)
    VALUES (user_id, found_project_id, score);
END$$
DELIMITER ;
```
| Ligne | Rôle |
| --- | --- |
| `DROP PROCEDURE IF EXISTS AddBonus;` | Rend le script rejouable : une procédure ne disparaît pas avec les tables |
| `CREATE PROCEDURE AddBonus(IN ...)` | Trois paramètres d'entrée, typés comme des colonnes |
| `DECLARE found_project_id INT;` | Variable locale, nommée autrement que la colonne `project_id` |
| `IF NOT EXISTS (...) THEN INSERT ...` | Crée le projet s'il est absent |
| `SELECT id INTO found_project_id ...` | Récupère l'`id` du projet, nouveau ou ancien |
| `INSERT INTO corrections ...` | Enregistre la correction |

Lancée par `CALL AddBonus(1, 'C', 90);`. Les arguments de `CALL` sont pris
dans l'ordre de déclaration ; une sous-requête entre parenthèses est
acceptée (`CALL AddBonus((SELECT id FROM users ...), ...)`). Sans paramètre :
parenthèses vides à la création et au `CALL`.

#### Fonction stockée
```sql
DROP FUNCTION IF EXISTS SafeDiv;
DELIMITER $$
CREATE FUNCTION SafeDiv(a INT, b INT)
RETURNS FLOAT
DETERMINISTIC
BEGIN
    IF b = 0 THEN
        RETURN 0;
    END IF;
    RETURN a / b;
END$$
DELIMITER ;
```
Paramètres sans `IN` (toujours en entrée). `RETURNS <type>` dans l'en-tête,
`RETURN <valeur>` dans le corps : `RETURN` sort aussitôt de la fonction.
`DETERMINISTIC` : mêmes arguments, même résultat.

#### Procédure ou fonction ?
| | Procédure | Fonction |
| --- | --- | --- |
| Appel | `CALL Nom(...);` : instruction à part entière | Dans une requête : `SELECT SafeDiv(a, b) FROM numbers;` |
| Résultat | Aucun : agit sur les tables | Une valeur, par `RETURN` |
| Paramètres | `IN` devant chacun | Sans `IN` |
| Type de retour | — | Obligatoire : `RETURNS <type>` |

### Vues

#### `CREATE OR REPLACE VIEW`
```sql
CREATE OR REPLACE VIEW need_meeting AS
SELECT name
FROM students
WHERE score < 80
AND (last_meeting IS NULL OR last_meeting < SUBDATE(CURDATE(), INTERVAL 1 MONTH));
```
Requête enregistrée sous un nom, interrogée comme une table
(`SELECT * FROM need_meeting;`). Ne stocke rien : réexécutée à chaque
lecture, donc toujours à jour, et `CURDATE()` y est évaluée à la lecture.
`OR REPLACE` rend le script rejouable en une instruction.
`SHOW CREATE VIEW` (ou `SHOW CREATE TABLE`) affiche la définition, réécrite
par MySQL (noms qualifiés, parenthèses, `DEFINER`).

### Index et performance

#### Index sur un préfixe
```sql
CREATE INDEX idx_name_first ON names (name(1));
```
Un index est une structure triée (B-tree) qui évite de relire toute la table.
`name(1)` n'indexe que le premier caractère : index petit, suffisant pour
`LIKE 'a%'`. Inutilisable pour `LIKE '%a'` (début du motif inconnu).
`PRIMARY KEY` et `UNIQUE` créent aussi un index. Un index doit être tenu à
jour à chaque écriture dans la table : il n'accélère que certaines lectures.

#### Index composite
```sql
CREATE INDEX idx_name_first_score ON names (name(1), score);
```
Indexe plusieurs colonnes dans un ordre précis : trié par initiale, puis par
score à initiale égale. Règle du préfixe gauche : utilisable pour un filtre
sur `name`, ou sur `name` et `score`, jamais sur `score` seul. Placer en
premier la colonne toujours présente dans les filtres.

#### `SHOW INDEX FROM <table>;`
Liste les index : `Key_name` (nom), `Seq_in_index` (position dans un index
composite), `Column_name`, `Sub_part` (nombre de caractères indexés, `NULL` si
toute la colonne), `Cardinality` (estimation du nombre de valeurs
distinctes, peut varier d'une analyse à l'autre).

#### `EXPLAIN <requête>;`
Affiche le plan d'exécution sans exécuter la requête.
| Colonne | Lecture |
| --- | --- |
| `type` | `ALL` : lecture complète de la table ; `range` : parcours d'une plage d'un index |
| `key` | Index retenu (`NULL` : aucun) |
| `rows` | Estimation du nombre de lignes lues |
| `key_len` | Octets d'index utilisés : `name(1)` latin1 nullable = 1 + 2 (longueur) + 1 (`NULL`) = 4 ; `score` INT nullable = 4 + 1 = 5 ; les deux = 9 |
| `Extra` | `Using index condition` : une partie du `WHERE` est testée dans l'index, avant de lire la ligne (*Index Condition Pushdown*) |

#### `IGNORE INDEX (<index>)`
`FROM names IGNORE INDEX (idx_name_first)` : interdit à MySQL d'utiliser cet
index pour cette requête. Sert à comparer avec et sans index sans le
supprimer.

#### Chronométrer côté serveur
```sql
SET @t = NOW(6);
SELECT COUNT(name) INTO @c FROM names WHERE name LIKE 'a%';
SELECT TIMESTAMPDIFF(MICROSECOND, @t, NOW(6)) / 1e6 AS seconds;
```
Mesure la requête seule, sans le démarrage du client. Répéter la mesure :
une seule ne prouve rien.

## Pièges

### Énoncé et correcteur

#### « Exécutable sur n'importe quelle base »
Ni `USE <base>;` ni préfixe `<base>.<table>` dans le fichier : la base est
choisie par la commande (`./scripts/run-sql.sh <fichier> <base>`).

#### Nom de colonne imposé par l'énoncé
Le correcteur compare la sortie complète, en-tête compris : `AS total_fans`
au lieu de `AS nb_fans` donne des chiffres justes et une tâche fausse.
Renommer un alias, c'est aussi le renommer dans `ORDER BY`.

#### Fichier sans saut de ligne final
L'énoncé l'exige pour chaque fichier. `tail -c1 <fichier> | xxd` doit
afficher `0a` ; sinon, ajouter une ligne vide après la dernière instruction.

#### Exemple de l'énoncé non trié
La sortie de la tâche 3 place 34 avant 35, probablement un exemple recalculé
sans être retrié. Suivre la consigne (« ranked by »), vérifier l'ensemble des
lignes plutôt que leur ordre exact.

#### État de départ d'un exemple d'énoncé
La tâche 12 affiche Jeanne à 82 avant l'appel, alors que son script
d'initialisation met 0 : l'exemple a tourné sur une base déjà modifiée.
Comparer la valeur finale, et repartir d'un état initial propre.

#### Nom de la clé dans l'erreur 1062
L'énoncé affiche `for key 'email'` ; MySQL 8.0.46 affiche
`for key 'users.email'`. Depuis 8.0.19, le message préfixe la clé par le nom
de la table. Même erreur, même contrainte.

#### Sortie conforme ne veut pas dire requête juste
La version sans parenthèses de la tâche 11 reproduit exactement les cinq
listes de l'énoncé : son scénario ne contient pas le cas qui la met en
défaut. Ajouter un cas de test pour chaque branche de la condition.

### Données et contraintes

#### `IF NOT EXISTS` ne compare pas la structure
Si une table du même nom existe déjà, même avec d'autres colonnes, la
création est sautée sans erreur. Supprimer la table de l'essai précédent
avant de tester une tâche qui la recrée.

#### Un `INSERT` refusé peut consommer un numéro
Refus par doublon (erreur 1062) : le numéro est déjà réservé quand la clé
unique est contrôlée, il est perdu (tâche 0 : `AUTO_INCREMENT` à 4 pour deux
lignes). Refus sur la valeur d'une colonne (erreurs 1265, 1048) : contrôle
fait avant la réservation, aucun numéro perdu (tâche 1 : John reçoit 3 après
le refus de Jean). Les identifiants ne sont jamais garantis consécutifs.

#### « Data truncated » sur un `ENUM` (erreur 1265)
Signifie que la valeur n'est pas dans la liste (`'FR'`), pas qu'elle a été
coupée. Hors mode strict, la ligne serait enregistrée avec une chaîne vide.

#### `DEFAULT` ne s'applique pas à un `NULL` explicite
`VALUES (..., NULL)` sur une colonne `NOT NULL` est refusé (erreur 1048) : la
valeur par défaut ne sert que si la colonne est absente de l'`INSERT`.

#### Division par zéro
`a / 0` renvoie `NULL` dans un `SELECT`, sans erreur. Dans une écriture
(`INSERT ... VALUES (7 / 0, 1)`), le mode strict la refuse (erreur 1365).
D'où une fonction comme `SafeDiv`.

### Requêtes

#### `ONLY_FULL_GROUP_BY`
Mode actif par défaut en 8.0 : chaque colonne du `SELECT` doit figurer dans
le `GROUP BY` ou être agrégée (`SUM`, `COUNT`…). Sinon, erreur : MySQL ne
saurait pas quelle valeur afficher pour le groupe.

#### Motif `LIKE` trop large
`'%Glam%'` attrape aussi `Glam` seul (29 groupes au lieu de 7). Écrire le
motif le plus précis que permet l'énoncé.

#### Ordre des égalités
`ORDER BY lifespan DESC` ne départage pas deux groupes à 34 ans : leur ordre
relatif n'est pas garanti. Ajouter une seconde clé de tri (`, band_name`) si
l'ordre doit être stable.

#### `= NULL` ne vaut jamais vrai
`NULL` signifie « inconnu » : `last_meeting = NULL` vaut `NULL`, la ligne
est écartée. Tâche 11 : la vue reste vide presque partout. Écrire
`IS NULL`.

#### `AND` passe avant `OR`
`a AND b OR c` se lit `(a AND b) OR c`. Sans parenthèses, la tâche 11
convoque aussi un élève noté 120 dont le dernier rendez-vous date de deux
mois.

#### `AVG(score * weight)` n'est pas une moyenne pondérée
Divise par le nombre de notes au lieu de la somme des poids : Jeanne
obtiendrait (91 + 146) / 2 = 118,5, au-dessus de la note maximale.
Diviser par `SUM(weight)`.

#### Colonne sans préfixe dans une sous-requête
Un nom non préfixé désigne la colonne de la table la plus proche. Dans la
tâche 13, `WHERE corrections.user_id = id` lit `projects.id`, pas
`users.id` : chaque élève reçoit 75,3333, sans erreur. Préfixer toute
colonne qui vient de la requête englobante.

### Déclencheurs

#### Colonnes d'un déclencheur : deux moments de contrôle
Une colonne inconnue dans `NEW` est refusée dès le `CREATE TRIGGER`
(erreur 1054). Une colonne inconnue dans l'autre table (`WHERE id = ...` sur
`items`, qui n'a pas d'`id`) passe à la création et ne casse qu'à la première
insertion, en annulant l'insertion elle-même. Toujours tester un déclencheur
par une écriture réelle, et relire les colonnes dans les `CREATE TABLE`.

#### Un déclencheur disparaît avec sa table
`DROP TABLE orders` supprime aussi ses déclencheurs. Relancer un
`CREATE TRIGGER` existant sans repartir des tables : « Trigger already
exists ».

#### `BEGIN ... END` sans `DELIMITER` (erreur 1064)
`You have an error in your SQL syntax ... near '' at line 4` : le client a
envoyé le `CREATE TRIGGER` coupé au premier `;` du corps.

#### Modifier `NEW` dans un déclencheur `AFTER` (erreur 1362)
`Updating of NEW row is not allowed in after trigger` : la ligne est déjà
écrite. Utiliser `BEFORE`.

#### Déclencheur qui réécrit sa propre table (erreur 1442)
Un `UPDATE users` dans un déclencheur sur `users` se crée sans erreur, puis
fait échouer chaque modification : `Can't update table 'users' in stored
function/trigger`. Modifier la ligne courante par `SET NEW.<colonne>`.

### Procédures et fonctions

#### Variable ou paramètre nommé comme une colonne
Dans une procédure, un nom porté à la fois par une variable et une colonne
désigne la variable. Paramètre `name` : `WHERE name = name` est toujours vrai,
le `SELECT INTO` ramène tous les projets, `Result consisted of more than one
row` (erreur 1172). Pire cas, sans erreur : `WHERE user_id = user_id` dans
une procédure dont le paramètre s'appelle `user_id` sélectionne toutes les
lignes ; la tâche 7 enregistre alors 85, moyenne de toute la table, au lieu
de 82. Donner aux variables des noms absents des tables (`project_name`,
`found_project_id`), ou préfixer la colonne (`corrections.user_id`).

#### Une procédure survit aux tables
Contrairement à un déclencheur, `DROP TABLE` ne supprime pas la procédure :
relancer le `CREATE PROCEDURE` échoue (« already exists ») sans un
`DROP PROCEDURE IF EXISTS` préalable. Même chose pour une fonction.

#### Fonction sans `DETERMINISTIC` (erreur 1418)
Journal binaire actif (`SELECT @@log_bin;` renvoie 1, défaut en 8.0) :
MySQL refuse une fonction qui ne déclare ni `DETERMINISTIC`, ni `NO SQL`, ni
`READS SQL DATA`. Déclarer la bonne caractéristique, pas désactiver la
sécurité `log_bin_trust_function_creators` que suggère le message.

#### Le type de retour décide de l'affichage
Pour 4 / 5, 2 / 3 : `RETURNS FLOAT` donne `0.8`, `0.666667` ;
`DECIMAL(10, 4)` donne `0.8000`, `0.6667` ; `INT` arrondit à `1`, `1`.
Choisir le type qui produit la sortie attendue.

### Index

#### Un index sur un préfixe ne dispense pas de lire la ligne
Mesuré sur 7,9 millions de noms : `LIKE 'a%'` passe de 2,2 s à 1,6 s avec
`idx_name_first`, moins que l'énoncé (2,19 s à 0,82 s). Explication
probable, non mesurée : l'index trouve les 303 000 candidats, mais ne
contenant qu'une lettre, il ne répond pas seul ; MySQL relit chaque ligne
complète dans la table. Tâche 9, index `(name(1), score)` :
`LIKE 'a%' AND score < 80` passe de 2,28 s à 0,41 s ; le score est filtré
dans l'index (`key_len` 9, `Using index condition`), seules les lignes
retenues sont relues.

#### Recréer un index existant (erreur 1061)
Relancer `CREATE INDEX` sur un index déjà présent : `Duplicate key name`.
Le supprimer d'abord (`DROP INDEX idx_name_first ON names;`) ou réimporter
le dump, dont le `DROP TABLE` emporte les index.

## Questions de révision

Format Kahoot : une seule bonne réponse par question, corrigé à la suite.
Se tester en cachant le corrigé.

### Tables et contraintes

**Q1.** Que fait `CREATE TABLE IF NOT EXISTS users (...)` si `users` existe déjà ?
- A. Elle remplace l'ancienne table
- B. Elle ne fait rien, avec un simple avertissement
- C. Elle provoque une erreur
- D. Elle ajoute les colonnes manquantes

**Q2.** Quelle contrainte refuse deux adresses e-mail identiques ?
- A. `NOT NULL`
- B. `UNIQUE`
- C. `DEFAULT`
- D. `AUTO_INCREMENT`

**Q3.** Combien de `PRIMARY KEY` une table peut-elle avoir ?
- A. Une seule
- B. Deux au maximum
- C. Une par colonne
- D. Aucune limite

**Q4.** `country ENUM('US', 'CO', 'TN') NOT NULL`, sans `DEFAULT` : valeur si l'`INSERT` omet la colonne ?
- A. `NULL`
- B. Une chaîne vide
- C. `'US'`
- D. Erreur

**Q5.** Insérer `'FR'` dans `ENUM('US', 'CO', 'TN')`, mode strict actif :
- A. La ligne est enregistrée avec `'FR'`
- B. Erreur 1265 « Data truncated »
- C. La ligne est enregistrée avec `'US'`
- D. La valeur est coupée en `'F'`

**Q6.** Vrai ou faux : `DEFAULT 'US'` s'applique quand on insère `NULL` explicitement.
- A. Vrai
- B. Faux

**Q7.** Un `INSERT` refusé pour doublon (erreur 1062) : le numéro `AUTO_INCREMENT` réservé…
- A. Est réutilisé par l'insertion suivante
- B. Est perdu
- C. N'a jamais été réservé
- D. Est attribué à la ligne existante

**Q8.** Comment MySQL stocke-t-il une colonne `BOOLEAN` ?
- A. `BIT`
- B. `CHAR(5)`
- C. `TINYINT(1)`
- D. `ENUM('true', 'false')`

**Q9.** Clé étrangère avec `ON DELETE CASCADE` : on supprime un élève. Ses corrections…
- A. Restent, avec `user_id` à `NULL`
- B. Restent inchangées
- C. Sont supprimées aussi
- D. Empêchent la suppression

**Q10.** Insérer une correction pour un `user_id` absent de `users` (clé étrangère) :
- A. Accepté
- B. Accepté avec un avertissement
- C. Refusé (erreur 1452)
- D. L'élève est créé automatiquement

### Requêtes

**Q11.** Quelle clause produit une ligne de résultat par pays ?
- A. `ORDER BY origin`
- B. `GROUP BY origin`
- C. `WHERE origin`
- D. `DISTINCT SUM(origin)`

**Q12.** `SELECT origin, band_name, SUM(fans) ... GROUP BY origin` avec `ONLY_FULL_GROUP_BY` :
- A. Affiche le premier groupe de chaque pays
- B. Affiche un groupe au hasard
- C. Erreur : `band_name` n'est ni groupé ni agrégé
- D. Ignore `band_name`

**Q13.** Quelle clause MySQL évalue-t-il en premier ?
- A. `SELECT`
- B. `WHERE`
- C. `FROM`
- D. `ORDER BY`

**Q14.** Un alias défini dans le `SELECT` (`AS nb_fans`) est utilisable dans :
- A. `WHERE`
- B. `ORDER BY`
- C. `FROM`
- D. Nulle part ailleurs

**Q15.** `name LIKE 'a%'` retient les noms qui :
- A. Contiennent un « a »
- B. Finissent par « a »
- C. Commencent par « a »
- D. Valent exactement « a% »

**Q16.** `IFNULL(split, 2024)` quand `split` vaut `NULL` renvoie :
- A. `NULL`
- B. 0
- C. 2024
- D. Une erreur

**Q17.** Pourquoi écrire 2024 plutôt que `YEAR(CURDATE())` dans la tâche 3 ?
- A. `YEAR()` n'existe pas en MySQL 8
- B. L'année en cours varie : résultat faux en 2026
- C. `CURDATE()` est plus lent
- D. Aucune différence

**Q18.** `COUNT(*)` et `COUNT(name)` sur une table où `name` contient des `NULL` :
- A. Donnent toujours le même résultat
- B. `COUNT(name)` ignore les lignes où `name` est `NULL`
- C. `COUNT(*)` ignore les `NULL`
- D. `COUNT(name)` provoque une erreur

**Q19.** Comment tester qu'une colonne n'a pas de valeur ?
- A. `col = NULL`
- B. `col == NULL`
- C. `col IS NULL`
- D. `col = ''`

**Q20.** `a AND b OR c` est évalué comme :
- A. `a AND (b OR c)`
- B. `(a AND b) OR c`
- C. De gauche à droite, sans priorité
- D. Erreur de syntaxe

**Q21.** `SELECT 7 / 0;` renvoie :
- A. 0
- B. `NULL`
- C. L'infini
- D. Une erreur

**Q22.** À quoi sert `JOIN projects ON projects.id = corrections.project_id` ?
- A. Copier `projects` dans `corrections`
- B. Coller à chaque correction la ligne de son projet
- C. Supprimer les projets sans correction
- D. Trier les corrections par projet

**Q23.** Moyenne pondérée de 91 (poids 1) et 73 (poids 2) :
- A. 82
- B. 79
- C. 118,5
- D. 85

### Déclencheurs

**Q24.** Quand un déclencheur s'exécute-t-il ?
- A. Quand on l'appelle avec `CALL`
- B. Automatiquement, à l'événement déclaré sur sa table
- C. Une fois par jour
- D. À la création de la table

**Q25.** Dans un déclencheur `AFTER INSERT ON orders`, `NEW` désigne :
- A. La table `orders` entière
- B. La ligne qui vient d'être insérée
- C. La ligne précédente
- D. La prochaine ligne à insérer

**Q26.** Pour corriger une valeur avant qu'elle soit enregistrée :
- A. `AFTER` + `UPDATE` sur la même table
- B. `BEFORE` + `SET NEW.colonne = ...`
- C. `AFTER` + `SET NEW.colonne = ...`
- D. `BEFORE` + `DELETE`

**Q27.** `SET NEW.valid_email = 0` dans un déclencheur `AFTER UPDATE` :
- A. Fonctionne
- B. Erreur 1362 : la ligne est déjà écrite
- C. Modifie la ligne suivante
- D. Est ignoré sans erreur

**Q28.** Après `DROP TABLE orders`, le déclencheur posé sur `orders` :
- A. Est supprimé aussi
- B. Reste et attend une nouvelle table
- C. Est déplacé sur une autre table
- D. Bloque le `DROP TABLE`

**Q29.** Pourquoi `DELIMITER $$` avant un `CREATE TRIGGER` avec `BEGIN ... END` ?
- A. Pour accélérer l'exécution
- B. Sinon le client coupe l'instruction au premier `;` du corps
- C. C'est obligatoire pour tout `CREATE`
- D. Pour commenter le code

**Q30.** Vrai ou faux : `DELIMITER` est une instruction SQL exécutée par le serveur.
- A. Vrai
- B. Faux

### Procédures et fonctions

**Q31.** Comment lance-t-on une procédure stockée ?
- A. `SELECT AddBonus(...)`
- B. `EXEC AddBonus(...)`
- C. `CALL AddBonus(...)`
- D. `RUN AddBonus(...)`

**Q32.** Quelle différence entre fonction et procédure stockées ?
- A. La fonction renvoie une valeur utilisable dans un `SELECT`
- B. La procédure est plus rapide
- C. La fonction ne prend pas de paramètre
- D. Aucune

**Q33.** Erreur 1418 à la création d'une fonction, journal binaire actif :
- A. Il manque `RETURNS`
- B. Il manque `DETERMINISTIC` (ou `NO SQL`, `READS SQL DATA`)
- C. Il manque `DELIMITER`
- D. La fonction existe déjà

**Q34.** Paramètre nommé `name`, puis `WHERE name = name` sur la table `projects` :
- A. Compare la colonne au paramètre
- B. Toujours vrai : les deux `name` désignent le paramètre
- C. Toujours faux
- D. Erreur de syntaxe

**Q35.** `SELECT id INTO v FROM projects ...` qui trouve deux lignes :
- A. Garde la première
- B. Garde la dernière
- C. Erreur 1172
- D. `v` reçoit `NULL`

**Q36.** Quel mot déclare une variable locale dans un bloc `BEGIN ... END` ?
- A. `SET`
- B. `VAR`
- C. `DECLARE`
- D. `LET`

**Q37.** Différence entre `DECLARE v INT;` et `SET @v = 5;` ?
- A. Aucune
- B. `@v` dure toute la connexion, `v` seulement pendant le bloc
- C. `@v` est réservée aux fonctions
- D. `v` est visible par toutes les connexions

**Q38.** Une sous-requête corrélée (`WHERE corrections.user_id = users.id`) est :
- A. Exécutée une seule fois
- B. Réévaluée pour chaque ligne de la requête englobante
- C. Interdite dans un `UPDATE`
- D. Toujours plus rapide qu'une jointure

**Q39.** Pourquoi `DROP PROCEDURE IF EXISTS` en tête du script ?
- A. Pour supprimer les tables
- B. Pour pouvoir relancer le script : la procédure survit aux tables
- C. Pour accélérer la procédure
- D. Il est obligatoire avant tout `CREATE`

### Vues

**Q40.** Que stocke une vue ?
- A. Une copie des données à sa création
- B. Seulement la requête, réexécutée à chaque lecture
- C. Un index
- D. Les résultats du dernier appel

**Q41.** Vrai ou faux : une vue qui utilise `CURDATE()` reste juste les jours suivants.
- A. Vrai
- B. Faux

### Index

**Q42.** `CREATE INDEX idx_name_first ON names (name(1))` indexe :
- A. Le premier nom de la table
- B. Le premier caractère de chaque nom
- C. Les noms d'un caractère
- D. Toute la colonne `name`

**Q43.** L'index `(name(1), score)` sert-il pour `WHERE score < 80` seul ?
- A. Oui
- B. Non : règle du préfixe gauche
- C. Seulement avec `ORDER BY`
- D. Seulement si la table est petite

**Q44.** Dans `EXPLAIN`, `type ALL` signifie :
- A. Tous les index sont utilisés
- B. Lecture complète de la table
- C. Toutes les colonnes sont renvoyées
- D. La requête est optimale

**Q45.** `name LIKE '%a'` peut-il utiliser un index sur `name` ?
- A. Oui, comme `LIKE 'a%'`
- B. Non : le début du motif est inconnu
- C. Oui, si l'index est composite
- D. Seulement en mode strict

**Q46.** Quelle opération un index rend-elle plus coûteuse ?
- A. Les écritures (`INSERT`, `UPDATE`, `DELETE`)
- B. Les `SELECT` sur la colonne indexée
- C. Les `SHOW TABLES`
- D. Aucune

**Q47.** `EXPLAIN` affiche `key_len` 9 pour l'index `(name(1), score)`. Cela signifie :
- A. 9 lignes lues
- B. Les deux colonnes de l'index servent
- C. Seule la première colonne sert
- D. L'index fait 9 Mo

## Corrigé

| Question | Réponse | Pourquoi |
| --- | --- | --- |
| Q1 | B | `IF NOT EXISTS` saute la création, avec un avertissement |
| Q2 | B | `UNIQUE` refuse les doublons (erreur 1062) |
| Q3 | A | Une seule clé primaire, qui peut couvrir plusieurs colonnes |
| Q4 | C | `ENUM ... NOT NULL` prend implicitement le premier élément |
| Q5 | B | Le mode strict transforme la valeur invalide en erreur 1265 |
| Q6 | B | Un `NULL` explicite est refusé (erreur 1048) |
| Q7 | B | Le numéro est réservé avant le contrôle de la clé unique |
| Q8 | C | `BOOLEAN` est un alias de `TINYINT(1)` |
| Q9 | C | `CASCADE` propage la suppression aux lignes liées |
| Q10 | C | La clé étrangère exige un `id` existant dans `users` |
| Q11 | B | `GROUP BY` fait une ligne par valeur distincte |
| Q12 | C | Chaque colonne doit être groupée ou agrégée |
| Q13 | C | `FROM` → `WHERE` → `GROUP BY` → `SELECT` → `ORDER BY` |
| Q14 | B | L'alias existe après le `SELECT`, donc dans `ORDER BY` |
| Q15 | C | `%` en fin de motif : n'importe quelle suite après « a » |
| Q16 | C | `IFNULL` remplace `NULL` par le second argument |
| Q17 | B | `CURDATE()` dépend du jour d'exécution |
| Q18 | B | `COUNT(colonne)` ne compte que les valeurs non nulles |
| Q19 | C | `= NULL` vaut `NULL`, jamais vrai |
| Q20 | B | `AND` est prioritaire sur `OR` |
| Q21 | B | Division par zéro dans un `SELECT` : `NULL`, sans erreur |
| Q22 | B | La jointure combine les lignes dont les `id` correspondent |
| Q23 | B | (91 × 1 + 73 × 2) / (1 + 2) = 237 / 3 = 79 |
| Q24 | B | Un déclencheur part seul sur `INSERT`, `UPDATE` ou `DELETE` |
| Q25 | B | `NEW` est la ligne insérée ; `OLD` n'existe pas sur `INSERT` |
| Q26 | B | Seul `BEFORE` peut modifier `NEW` avant l'écriture |
| Q27 | B | Erreur 1362 : trop tard, la ligne est écrite |
| Q28 | A | Un déclencheur appartient à sa table |
| Q29 | B | Le client envoie l'instruction dès qu'il lit `;` |
| Q30 | B | Commande du client `mysql`, jamais vue par le serveur |
| Q31 | C | `CALL` lance une procédure |
| Q32 | A | Fonction : `RETURNS` + `RETURN`, utilisable dans une requête |
| Q33 | B | Le journal binaire exige de déclarer le comportement |
| Q34 | B | Dans une procédure, la variable l'emporte sur la colonne |
| Q35 | C | `SELECT ... INTO` exige une seule ligne |
| Q36 | C | `DECLARE`, en tête du `BEGIN` |
| Q37 | B | Variable de session (`@`) contre variable locale |
| Q38 | B | Elle cite la ligne en cours de la requête englobante |
| Q39 | B | Sinon « PROCEDURE already exists » à la relance |
| Q40 | B | Une vue ne contient aucune donnée |
| Q41 | A | `CURDATE()` est évaluée à chaque lecture |
| Q42 | B | `name(1)` : préfixe d'un caractère |
| Q43 | B | Les scores ne sont triés qu'à l'intérieur de chaque initiale |
| Q44 | B | *Full table scan* : aucune aide d'index |
| Q45 | B | Il faudrait connaître le début du nom |
| Q46 | A | Chaque écriture doit aussi mettre l'index à jour |
| Q47 | B | 4 octets pour `name(1)` + 5 pour `score` |

## Index des termes

**`ADDDATE` / `SUBDATE`** — Avancent ou reculent une date d'un intervalle (`INTERVAL 1 MONTH`).

**`AFTER` / `BEFORE`** — Moment d'un déclencheur : après ou avant l'écriture de la ligne.

**Agrégation (fonction d')** — Résume plusieurs lignes en une valeur : `COUNT`, `SUM`, `AVG`.

**Alias (`AS`)** — Nom donné à une colonne de résultat ou à une expression.

**`ASC` / `DESC`** — Tri croissant (par défaut) ou décroissant dans `ORDER BY`.

**`AUTO_INCREMENT`** — Numérotation automatique d'une colonne entière à chaque insertion.

**`AVG`** — Moyenne d'une colonne ; `NULL` sur zéro ligne.

**B-tree** — Arbre équilibré trié : structure des index MySQL.

**`BEGIN ... END`** — Bloc de plusieurs instructions, corps d'un déclencheur, d'une procédure ou d'une fonction.

**`BOOLEAN`** — Alias de `TINYINT(1)` : 0 faux, 1 vrai.

**`CALL`** — Lance une procédure stockée.

**Cardinalité** — Estimation du nombre de valeurs distinctes d'un index.

**`CASCADE` (`ON DELETE`)** — Supprime les lignes liées quand la ligne référencée est supprimée.

**Clé étrangère (`FOREIGN KEY`)** — Colonne dont chaque valeur doit exister dans la clé d'une autre table.

**Clé primaire (`PRIMARY KEY`)** — Identifiant unique et non nul de chaque ligne ; une par table.

**Collation** — Règle de comparaison des textes (casse, accents) ; `_ci` : insensible à la casse.

**Conteneur** — Programme isolé lancé par Docker, ici le serveur MySQL.

**Contrainte** — Règle que MySQL fait respecter à chaque écriture (`NOT NULL`, `UNIQUE`, clé étrangère…).

**`COUNT`** — Compte les lignes ; `COUNT(colonne)` ignore les `NULL`.

**`CREATE OR REPLACE`** — Crée un objet ou remplace sa définition ; rend le script rejouable.

**`CURDATE`** — Date du jour, évaluée à chaque exécution.

**DDL** — *Data Definition Language* : instructions qui créent ou modifient la structure (`CREATE`, `DROP`, `ALTER`).

**`DECIMAL`** — Nombre décimal exact à nombre de décimales fixe.

**Déclencheur (`TRIGGER`)** — SQL exécuté automatiquement à chaque `INSERT`, `UPDATE` ou `DELETE` sur une table.

**`DECLARE`** — Déclare une variable locale en tête d'un bloc `BEGIN`.

**`DEFAULT`** — Valeur prise quand l'`INSERT` omet la colonne.

**`DELIMITER`** — Commande du client qui change le marqueur de fin d'instruction.

**`DETERMINISTIC`** — Déclare qu'une fonction rend toujours le même résultat pour les mêmes arguments.

**Docker / Docker Compose** — Outil qui lance des conteneurs / fichier qui décrit les conteneurs à lancer ensemble.

**Dump** — Fichier SQL qui recrée une table et ses données.

**`ENUM`** — Type limité à une liste fermée de valeurs.

**`EXISTS`** — Vrai si une sous-requête renvoie au moins une ligne.

**`EXPLAIN`** — Affiche le plan d'exécution d'une requête sans l'exécuter.

**`FLOAT`** — Nombre à virgule flottante ; affiche les décimales utiles.

**Fonction stockée** — Programme enregistré qui renvoie une valeur, utilisable dans une requête.

**`FOR EACH ROW`** — Le déclencheur s'exécute une fois par ligne concernée.

**`GROUP BY`** — Regroupe les lignes par valeur, une ligne de résultat par groupe.

**`healthcheck`** — Test périodique qui déclare un conteneur sain (`healthy`).

**Hook `pre-commit`** — Script lancé par Git avant chaque commit, qui peut le refuser.

**`IF ... THEN ... END IF`** — Condition dans un bloc `BEGIN ... END`.

**`IFNULL`** — Remplace `NULL` par une valeur de secours.

**`IGNORE INDEX`** — Interdit l'usage d'un index pour une requête.

**`IN` (paramètre)** — Paramètre d'entrée d'une procédure.

**Index** — Structure triée qui accélère certaines recherches, au prix des écritures.

**Index composite** — Index sur plusieurs colonnes, dans un ordre précis.

**Index Condition Pushdown** — Filtrage d'une partie du `WHERE` dans l'index, avant la lecture de la ligne (`Using index condition`).

**Index sur un préfixe** — Index limité aux premiers caractères d'une colonne (`name(1)`).

**InnoDB** — Moteur de stockage par défaut de MySQL : gère clés étrangères et annulation d'opérations.

**`INT`** — Entier signé sur 4 octets.

**`IS NULL`** — Teste l'absence de valeur.

**Jointure (`JOIN ... ON`)** — Combine les lignes de deux tables selon une condition.

**Journal binaire (*binary log*)** — Enregistrement de chaque modification, pour la rejouer sur une copie de la base.

**`key_len`** — Colonne d'`EXPLAIN` : octets d'index réellement utilisés.

**`LAST_INSERT_ID`** — Dernier numéro `AUTO_INCREMENT` attribué par la connexion.

**`LIKE`** — Filtre texte avec jokers : `%` (toute suite), `_` (un caractère).

**Mode strict (`STRICT_TRANS_TABLES`)** — Transforme une valeur invalide en erreur au lieu d'un avertissement.

**Moyenne pondérée** — `SUM(note × poids) / SUM(poids)`.

**`NEW` / `OLD`** — Dans un déclencheur : la ligne après / avant l'écriture.

**`NOT NULL`** — Contrainte : valeur obligatoire.

**`NULL`** — Absence de valeur, « inconnu » ; toute comparaison avec `=` donne `NULL`.

**`ONLY_FULL_GROUP_BY`** — Mode qui exige que chaque colonne du `SELECT` soit groupée ou agrégée.

**`ORDER BY`** — Trie le résultat.

**phpMyAdmin** — Interface web de consultation des bases.

**Plan d'exécution** — Façon dont MySQL compte traiter une requête, affichée par `EXPLAIN`.

**Préfixe gauche (règle du)** — Un index composite ne sert que si le filtre porte sur ses premières colonnes.

**Procédure stockée** — Programme SQL enregistré dans la base, lancé par `CALL`.

**`RETURN` / `RETURNS`** — Valeur renvoyée par une fonction / son type, déclaré dans l'en-tête.

**`SELECT ... INTO`** — Range un résultat d'une ligne dans une variable.

**`sql_mode`** — Liste des modes de fonctionnement actifs du serveur.

**Sous-requête corrélée** — Sous-requête qui cite la ligne en cours de la requête englobante ; réévaluée pour chaque ligne.

**Sous-requête scalaire** — Sous-requête qui renvoie une seule valeur, utilisable comme un nombre.

**`SUM`** — Somme d'une colonne.

**`TIMESTAMPDIFF`** — Écart entre deux instants dans une unité donnée.

**`UNIQUE`** — Contrainte qui refuse les doublons ; crée un index.

**`utf8mb4` / `latin1`** — Jeux de caractères : Unicode complet / alphabet latin sur un octet.

**`VARCHAR(n)`** — Texte de longueur variable, `n` caractères au plus.

**Variable de session (`@`)** — Variable sans déclaration, qui dure toute la connexion.

**Variable locale** — Variable déclarée par `DECLARE`, limitée au bloc en cours.

**Volume** — Espace de stockage Docker qui conserve les données après l'arrêt du conteneur.

**Vue (`VIEW`)** — Requête enregistrée sous un nom, interrogée comme une table, sans données propres.

**`YEAR`** — Type année ; fonction qui extrait l'année d'une date.

**`\G`** — Terminaison du client `mysql` qui affiche le résultat en fiche verticale.
