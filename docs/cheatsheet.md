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

### `curl -sSf -o <fichier> '<url>'`
Télécharge une URL dans un fichier. `-s` sans barre de progression, `-S`
affiche quand même les erreurs, `-f` échoue sur une erreur HTTP au lieu
d'enregistrer la page d'erreur. URL entre apostrophes : elle contient des `&`.

### `unzip -l <archive>` / `unzip -q -n <archive> -d <dossier>`
`-l` liste le contenu sans rien extraire : à faire avant d'extraire.
`-d` choisit le dossier de destination, `-n` n'écrase aucun fichier existant,
`-q` n'affiche pas la liste des fichiers.

### Importer un dump
```bash
./scripts/run-sql.sh data/metal_bands.sql holberton
```
Un dump est un fichier SQL qui recrée une table et ses données. Le lire
avant de l'exécuter : il commence souvent par `DROP TABLE IF EXISTS`.

## Fonctions natives

### `SUM(<colonne>)`
Fonction d'agrégation : additionne la colonne sur chaque groupe du
`GROUP BY`, ou sur toute la table sans `GROUP BY`. Ignore les `NULL`.

### `AVG(<colonne>)`
Moyenne de la colonne sur chaque groupe, ou sur toutes les lignes filtrées.
Ignore les `NULL` ; sur zéro ligne, renvoie `NULL` (pas 0). Résultat
décimal : `(80 + 96 + 75) / 3` donne `83.6667` dans une colonne `FLOAT`.

### `IFNULL(<valeur>, <remplacement>)`
Renvoie `<valeur>`, ou `<remplacement>` si elle vaut `NULL`.
`IFNULL(split, 2024)` : un groupe sans date de séparation est compté actif
jusqu'en 2024. `COALESCE(a, b, c)` fait de même avec plus de deux valeurs.

### `YEAR(CURDATE())`
`CURDATE()` renvoie la date du jour, `YEAR()` en extrait l'année. Varie selon
le jour d'exécution : à proscrire quand l'énoncé fixe une année.

### `SUBDATE(<date>, INTERVAL <n> <unité>)` / `ADDDATE(...)`
Recule ou avance une date : `SUBDATE(CURDATE(), INTERVAL 1 MONTH)` donne la
date d'il y a un mois. Unités : `DAY`, `WEEK`, `MONTH`, `YEAR`… Un mois
calendaire, pas 30 jours ; ramené au dernier jour valide (31 mars moins un
mois = 28 février). `ADDDATE(d, INTERVAL -2 MONTH)` recule aussi.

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

### `ENUM('A', 'B', 'C')` avec `DEFAULT`
```sql
country ENUM('US', 'CO', 'TN') NOT NULL DEFAULT 'US'
```
Limite la colonne à une liste fermée de valeurs ; MySQL stocke le numéro de
la valeur (1 octet). `DEFAULT` donne la valeur prise quand l'`INSERT` omet la
colonne. Sans `DEFAULT`, une colonne `ENUM ... NOT NULL` prend implicitement
le premier élément : l'écrire rend la règle lisible dans le schéma.

### `SELECT @@sql_mode;`
Affiche les modes actifs du serveur. `STRICT_TRANS_TABLES` (actif par défaut
en 8.0) transforme en erreur une valeur invalide, au lieu de l'enregistrer
dégradée avec un simple avertissement.

### Agréger et classer
```sql
SELECT origin, SUM(fans) AS nb_fans
FROM metal_bands
GROUP BY origin
ORDER BY nb_fans DESC;
```
`GROUP BY` fait une ligne par valeur distincte de `origin` ; `SUM` calcule le
total de chaque groupe ; `AS` nomme la colonne calculée ; `ORDER BY ... DESC`
trie du plus grand au plus petit (`ASC`, croissant, par défaut).

### `LIKE '%motif%'`
Filtre texte : `%` remplace n'importe quelle suite de caractères (même
vide), `_` exactement un caractère. `'%Glam rock%'` : contient « Glam rock »
n'importe où, utile pour une liste stockée dans une seule colonne.
Insensible à la casse avec la collation par défaut (`utf8mb4_0900_ai_ci`).

### Calcul dans le `SELECT`
```sql
SELECT band_name, IFNULL(split, 2024) - formed AS lifespan
```
Une colonne de résultat peut être une expression ; `AS` lui donne son nom.
Les colonnes `YEAR` se soustraient comme des nombres.

### Ordre d'évaluation d'une requête
`FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`.
Un alias défini dans le `SELECT` est donc utilisable dans `ORDER BY`, pas
dans `WHERE`.

### Déclencheur (`TRIGGER`)
```sql
CREATE TRIGGER update_stock_after_order
AFTER INSERT ON orders
FOR EACH ROW
UPDATE items SET quantity = quantity - NEW.number WHERE name = NEW.item_name;
```
SQL exécuté par MySQL lui-même à chaque `INSERT`, `UPDATE` ou `DELETE` sur la
table. `AFTER` : après l'écriture, donc seulement si elle a réussi.
`FOR EACH ROW` : une fois par ligne. `NEW` : la ligne insérée ou modifiée ;
`OLD` : la ligne avant modification ou suppression. L'écriture et le
déclencheur forment une seule opération : si l'un échoue, tout est annulé.
Corps d'une seule instruction : pas besoin de `DELIMITER`.

### Déclencheur `BEFORE` qui corrige la ligne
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

### `IF <condition> THEN ... END IF;`
Condition, utilisable seulement dans un bloc `BEGIN ... END` (déclencheur,
procédure, fonction). Variantes : `ELSEIF <condition> THEN`, `ELSE`.

### `DELIMITER $$` ... `DELIMITER ;`
Commande du client `mysql`, jamais envoyée au serveur : change le marqueur
de fin d'instruction. Indispensable dès qu'un corps `BEGIN ... END` contient
des `;`, sinon le client coupe le `CREATE` au premier `;`. Terminer le bloc
par `END$$`, puis rétablir `DELIMITER ;`.

### `SHOW TRIGGERS\G`
Liste les déclencheurs de la base : nom, événement, moment, table, corps.

### Procédure stockée
```sql
DROP PROCEDURE IF EXISTS AddBonus;
DELIMITER $$
CREATE PROCEDURE AddBonus(IN user_id INT, IN project_name VARCHAR(255), IN score INT)
BEGIN
    DECLARE found_project_id INT;
    ...
END$$
DELIMITER ;
```
Programme SQL enregistré dans la base, lancé par `CALL AddBonus(1, 'C', 90);`.
`IN` : paramètre reçu en entrée, typé comme une colonne. Les arguments de
`CALL` sont pris dans l'ordre de déclaration ; une sous-requête entre
parenthèses est acceptée (`CALL AddBonus((SELECT id FROM users ...), ...)`).
`DROP PROCEDURE IF EXISTS` rend le script rejouable.

### Fonction stockée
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
Renvoie une valeur et s'utilise dans une requête (`SELECT SafeDiv(a, b)
FROM numbers;`), contrairement à une procédure appelée par `CALL`.
Paramètres sans `IN` (toujours en entrée). `RETURNS <type>` dans l'en-tête,
`RETURN <valeur>` dans le corps : `RETURN` sort aussitôt de la fonction.
`DETERMINISTIC` : mêmes arguments, même résultat.

### `DECLARE <variable> <type>;`
Variable locale d'une procédure, d'une fonction ou d'un déclencheur ; vaut
`NULL` tant qu'on ne lui a rien affecté. Toujours en tête du `BEGIN`.

### `SELECT <colonne> INTO <variable> FROM ...`
Range le résultat dans une variable au lieu de l'afficher. La requête doit
renvoyer une seule ligne (sinon erreur 1172).

### `IF NOT EXISTS (SELECT 1 FROM ... WHERE ...) THEN`
`EXISTS` : vrai si la sous-requête renvoie au moins une ligne. `SELECT 1`
suffit, seule la présence d'une ligne compte. Sert à « créer si absent ».

### Sous-requête scalaire dans un `UPDATE`
```sql
UPDATE users
SET average_score = (
    SELECT AVG(score) FROM corrections WHERE corrections.user_id = user_id
)
WHERE id = user_id;
```
Une requête entre parenthèses qui renvoie une seule valeur s'utilise comme
un nombre. Calcul et écriture en une instruction, sans variable.

### Jointure (`JOIN ... ON`)
```sql
FROM corrections
JOIN projects ON projects.id = corrections.project_id
```
Colle à chaque ligne de `corrections` la ligne de `projects` dont l'`id`
correspond (la clé étrangère). Les colonnes des deux tables deviennent
utilisables ensemble, ici la note et le poids du projet.

### Moyenne pondérée
```sql
SUM(corrections.score * projects.weight) / SUM(projects.weight)
```
Chaque note compte autant de fois que son poids : somme des notes × poids,
divisée par la somme des poids. Jeanne : (91 × 1 + 73 × 2) / 3 = 79.

### Sous-requête corrélée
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
Procédure sans paramètre : parenthèses vides à la création et au `CALL`.

### `<table>.<colonne>`
Nom préfixé par sa table : désigne toujours la colonne, jamais une variable
ou un paramètre du même nom.

### Index sur un préfixe
```sql
CREATE INDEX idx_name_first ON names (name(1));
```
Un index est une structure triée (B-tree) qui évite de relire toute la table.
`name(1)` n'indexe que le premier caractère : index petit, suffisant pour
`LIKE 'a%'`. Inutilisable pour `LIKE '%a'` (début du motif inconnu).
`PRIMARY KEY` et `UNIQUE` créent aussi un index.

### Index composite
```sql
CREATE INDEX idx_name_first_score ON names (name(1), score);
```
Indexe plusieurs colonnes dans un ordre précis : trié par initiale, puis par
score à initiale égale. Règle du préfixe gauche : utilisable pour un filtre
sur `name`, ou sur `name` et `score`, jamais sur `score` seul. Placer en
premier la colonne toujours présente dans les filtres.

### `SHOW INDEX FROM <table>;`
Liste les index : `Key_name` (nom), `Column_name`, `Sub_part` (nombre de
caractères indexés, `NULL` si toute la colonne), `Cardinality` (estimation
du nombre de valeurs distinctes, peut varier d'une analyse à l'autre).

### `EXPLAIN <requête>;`
Affiche le plan d'exécution sans exécuter la requête. `type ALL` : lecture
complète de la table ; `type range` : parcours d'une plage d'un index.
`key` : index retenu. `rows` : estimation du nombre de lignes lues.
`key_len` : octets de l'index réellement utilisés, donc combien de colonnes
d'un index composite servent (`name(1)` latin1 nullable = 1 + 2 de longueur
+ 1 de `NULL` = 4 ; `score` INT nullable = 4 + 1 = 5 ; les deux = 9).
`Using index condition` : une partie du `WHERE` est testée dans l'index,
avant de lire la ligne (*Index Condition Pushdown*).

### `IGNORE INDEX (<index>)`
`FROM names IGNORE INDEX (idx_name_first)` : interdit à MySQL d'utiliser cet
index pour cette requête. Sert à comparer avec et sans index sans le
supprimer.

### Chronométrer côté serveur
```sql
SET @t = NOW(6);
SELECT COUNT(name) INTO @c FROM names WHERE name LIKE 'a%';
SELECT TIMESTAMPDIFF(MICROSECOND, @t, NOW(6)) / 1e6 AS seconds;
```
`NOW(6)` : date et heure à la microseconde. Mesure la requête seule, sans
le démarrage du client ; répéter la mesure, une seule ne prouve rien.

### Vue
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

### `IS NULL` / `IS NOT NULL`
Seule façon de tester l'absence de valeur.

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

### Un `INSERT` refusé peut consommer un numéro
Refus par doublon (erreur 1062) : le numéro est déjà réservé quand la clé
unique est contrôlée, il est perdu (tâche 0 : `AUTO_INCREMENT` à 4 pour deux
lignes). Refus sur la valeur d'une colonne (erreurs 1265, 1048) : contrôle
fait avant la réservation, aucun numéro perdu (tâche 1 : John reçoit 3 après
le refus de Jean). Les identifiants ne sont jamais garantis consécutifs.

### « Data truncated » sur un `ENUM` (erreur 1265)
Signifie que la valeur n'est pas dans la liste (`'FR'`), pas qu'elle a été
coupée. Hors mode strict, la ligne serait enregistrée avec une chaîne vide.

### `DEFAULT` ne s'applique pas à un `NULL` explicite
`VALUES (..., NULL)` sur une colonne `NOT NULL` est refusé (erreur 1048) : la
valeur par défaut ne sert que si la colonne est absente de l'`INSERT`.

### Nom de colonne imposé par l'énoncé
Le correcteur compare la sortie complète, en-tête compris : `AS total_fans`
au lieu de `AS nb_fans` donne des chiffres justes et une tâche fausse.
Renommer un alias, c'est aussi le renommer dans `ORDER BY`.

### `ONLY_FULL_GROUP_BY`
Mode actif par défaut en 8.0 : chaque colonne du `SELECT` doit figurer dans
le `GROUP BY` ou être agrégée (`SUM`, `COUNT`…). Sinon, erreur : MySQL ne
saurait pas quelle valeur afficher pour le groupe.

### Motif `LIKE` trop large
`'%Glam%'` attrape aussi `Glam` seul (29 groupes au lieu de 7). Écrire le
motif le plus précis que permet l'énoncé.

### Exemple de l'énoncé non trié
La sortie de la tâche 3 place 34 avant 35 : exemple recalculé sans être
retrié. Suivre la consigne (« ranked by »), vérifier l'ensemble des lignes
plutôt que leur ordre exact.

### Ordre des égalités
`ORDER BY lifespan DESC` ne départage pas deux groupes à 34 ans : leur ordre
relatif n'est pas garanti. Ajouter une seconde clé de tri (`, band_name`) si
l'ordre doit être stable.

### Colonnes d'un déclencheur : deux moments de contrôle
Une colonne inconnue dans `NEW` est refusée dès le `CREATE TRIGGER`
(erreur 1054). Une colonne inconnue dans l'autre table (`WHERE id = ...` sur
`items`, qui n'a pas d'`id`) passe à la création et ne casse qu'à la première
insertion, en annulant l'insertion elle-même. Toujours tester un déclencheur
par une écriture réelle, et relire les colonnes dans les `CREATE TABLE`.

### Un déclencheur disparaît avec sa table
`DROP TABLE orders` supprime aussi ses déclencheurs. Relancer un
`CREATE TRIGGER` existant sans repartir des tables : « Trigger already
exists ».

### `BEGIN ... END` sans `DELIMITER` (erreur 1064)
`You have an error in your SQL syntax ... near '' at line 4` : le client a
envoyé le `CREATE TRIGGER` coupé au premier `;` du corps.

### Modifier `NEW` dans un déclencheur `AFTER` (erreur 1362)
`Updating of NEW row is not allowed in after trigger` : la ligne est déjà
écrite. Utiliser `BEFORE`.

### Déclencheur qui réécrit sa propre table (erreur 1442)
Un `UPDATE users` dans un déclencheur sur `users` se crée sans erreur, puis
fait échouer chaque modification : `Can't update table 'users' in stored
function/trigger`. Modifier la ligne courante par `SET NEW.<colonne>`.

### Variable ou paramètre nommé comme une colonne (erreur 1172)
Dans une procédure, un nom porté à la fois par une variable et une colonne
désigne la variable. Paramètre `name` : `WHERE name = name` est toujours vrai,
le `SELECT INTO` ramène tous les projets, `Result consisted of more than one
row`. Donner aux variables des noms absents des tables (`project_name`,
`found_project_id`), ou préfixer la colonne (`corrections.user_id`).
Pire cas, sans erreur : `WHERE user_id = user_id` dans une procédure dont le
paramètre s'appelle `user_id` sélectionne toutes les lignes ; la tâche 7
enregistre alors 85, moyenne de toute la table, au lieu de 82.

### Une procédure survit aux tables
Contrairement à un déclencheur, `DROP TABLE` ne supprime pas la procédure :
relancer le `CREATE PROCEDURE` échoue (« already exists ») sans un
`DROP PROCEDURE IF EXISTS` préalable.

### Un index sur un préfixe ne dispense pas de lire la ligne
Mesuré sur 7,9 millions de noms : `LIKE 'a%'` passe de 2,2 s à 1,6 s avec
`idx_name_first`, moins que l'énoncé (2,19 s à 0,82 s). L'index trouve les
303 000 candidats, mais ne contenant qu'une lettre, il ne peut pas répondre
seul : MySQL relit chaque ligne complète dans la table. Le gain dépend du
nombre de lignes trouvées et de la machine.
Tâche 9, index `(name(1), score)` : `LIKE 'a%' AND score < 80` passe de
2,28 s à 0,41 s. Le score est filtré dans l'index (`key_len` 9,
`Using index condition`) : seules les lignes retenues sont relues.

### Recréer un index existant (erreur 1061)
Relancer `CREATE INDEX` sur un index déjà présent : `Duplicate key name`.
Le supprimer d'abord (`DROP INDEX idx_name_first ON names;`) ou réimporter
le dump, dont le `DROP TABLE` emporte les index.

### Fichier sans saut de ligne final
L'énoncé l'exige pour chaque fichier. `tail -c1 <fichier> | xxd` doit
afficher `0a` ; sinon, ajouter une ligne vide après la dernière instruction.

### Division par zéro
`a / 0` renvoie `NULL` en MySQL, sans erreur (le mode strict ne s'applique
qu'aux écritures dans les tables). D'où une fonction comme `SafeDiv`.

### Fonction sans `DETERMINISTIC` (erreur 1418)
Journal binaire actif (`SELECT @@log_bin;` renvoie 1, défaut en 8.0) :
MySQL refuse une fonction qui ne déclare ni `DETERMINISTIC`, ni `NO SQL`, ni
`READS SQL DATA`. Déclarer la bonne caractéristique, pas désactiver la
sécurité `log_bin_trust_function_creators` que suggère le message.

### Le type de retour décide de l'affichage
Pour 4 / 5, 2 / 3 : `RETURNS FLOAT` donne `0.8`, `0.666667` ;
`DECIMAL(10, 4)` donne `0.8000`, `0.6667` ; `INT` arrondit à `1`, `1`.
Choisir le type qui produit la sortie attendue.

### `= NULL` ne vaut jamais vrai
`NULL` signifie « inconnu » : `last_meeting = NULL` vaut `NULL`, la ligne
est écartée. Tâche 11 : la vue reste vide presque partout. Écrire
`IS NULL`.

### `AND` passe avant `OR`
`a AND b OR c` se lit `(a AND b) OR c`. Sans parenthèses, la tâche 11
convoque aussi un élève noté 120 dont le dernier rendez-vous date de deux
mois. Parenthéser tout `OR` combiné à un `AND`.

### Sortie conforme ne veut pas dire requête juste
La version sans parenthèses de la tâche 11 reproduit exactement les cinq
listes de l'énoncé : son scénario ne contient pas le cas qui la met en
défaut. Ajouter un cas de test pour chaque branche de la condition.

### `AVG(score * weight)` n'est pas une moyenne pondérée
Divise par le nombre de notes au lieu de la somme des poids : Jeanne
obtiendrait (91 + 146) / 2 = 118,5, au-dessus de la note maximale.
Diviser par `SUM(weight)`.

### État de départ d'un exemple d'énoncé
La tâche 12 affiche Jeanne à 82 avant l'appel, alors que son script
d'initialisation met 0 : l'exemple a tourné sur une base déjà modifiée.
Comparer la valeur finale, et repartir d'un état initial propre.

### Colonne sans préfixe dans une sous-requête
Un nom non préfixé désigne la colonne de la table la plus proche. Dans la
tâche 13, `WHERE corrections.user_id = id` lit `projects.id`, pas
`users.id` : chaque élève reçoit 75,3333, sans erreur. Préfixer toute
colonne qui vient de la requête englobante.
