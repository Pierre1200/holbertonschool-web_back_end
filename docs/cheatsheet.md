# MySQL advanced — fiche

Une section par notion du projet : ce que c'est, la syntaxe tirée des
tâches, quand s'en servir, et les questions qu'on peut te poser.

## Utiliser MySQL dans ce projet

| But | Commande |
| --- | --- |
| Démarrer MySQL et phpMyAdmin | `docker compose up -d --wait` |
| Exécuter un fichier SQL sur une base | `./scripts/run-sql.sh <fichier.sql> holberton` |
| Importer un dump (table + données) | `./scripts/run-sql.sh data/names.sql holberton` |
| Voir les tables dans le navigateur | <http://127.0.0.1:8081>, utilisateur `root` |
| Arrêter (données conservées) | `docker compose down` |
| Tout effacer, données comprises | `docker compose down -v` |

Explorer une base, en SQL :

```sql
SHOW DATABASES;              -- les bases du serveur
SHOW TABLES;                 -- les tables de la base courante
SHOW CREATE TABLE users\G    -- la définition complète d'une table (\G : affichage vertical)
SHOW INDEX FROM names;       -- les index d'une table
SHOW TRIGGERS\G              -- les déclencheurs de la base
```

## 1. Tables et contraintes — tâches 0 et 1

**En bref.** Une contrainte est une règle que MySQL fait respecter à chaque
écriture : une insertion qui la viole est refusée.

```sql
CREATE TABLE IF NOT EXISTS users (                       -- ne fait rien si la table existe
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,          -- identifiant numéroté automatiquement
    email VARCHAR(255) NOT NULL UNIQUE,                  -- obligatoire, sans doublon
    name VARCHAR(255),                                   -- facultatif
    country ENUM('US', 'CO', 'TN') NOT NULL DEFAULT 'US' -- valeur limitée à la liste
);
```

| Contrainte | Effet |
| --- | --- |
| `NOT NULL` | Valeur obligatoire |
| `UNIQUE` | Refuse les doublons |
| `PRIMARY KEY` | Identifiant de la ligne : unique, jamais nul, une seule par table |
| `AUTO_INCREMENT` | MySQL attribue le numéro suivant |
| `DEFAULT` | Valeur prise quand l'`INSERT` omet la colonne |
| `ENUM(...)` | Une valeur parmi une liste fermée |
| `FOREIGN KEY ... REFERENCES` | La valeur doit exister dans une autre table |

**Quand s'en servir.** Pour toute règle métier qui doit tenir quoi qu'il
arrive : un e-mail par compte, un pays parmi une liste.

**Questions**

- *Pourquoi mettre `UNIQUE` sur l'e-mail dans la table plutôt que vérifier
  dans le code ?* — La base garantit la règle même si l'application a un bug
  ou si plusieurs programmes écrivent dans la table.
- *Différence entre `PRIMARY KEY` et `UNIQUE` ?* — Une seule clé primaire par
  table, jamais `NULL`, elle identifie la ligne. On peut poser plusieurs
  `UNIQUE`, et ils acceptent des `NULL`.
- *Que se passe-t-il si on insère `'FR'` dans `ENUM('US', 'CO', 'TN')` ?* —
  L'insertion est refusée (erreur « Data truncated ») : la valeur n'est pas
  dans la liste.

## 2. Requêtes d'agrégation — tâches 2 et 3

**En bref.** Une agrégation regroupe des lignes et calcule une valeur par
groupe : somme, moyenne, nombre.

```sql
SELECT origin, SUM(fans) AS nb_fans    -- AS : nom de la colonne calculée
FROM metal_bands
GROUP BY origin                        -- une ligne par pays
ORDER BY nb_fans DESC;                 -- du plus grand au plus petit
```

```sql
SELECT band_name, IFNULL(split, 2024) - formed AS lifespan  -- pas de date de fin : 2024
FROM metal_bands
WHERE style LIKE '%Glam rock%'                              -- % : n'importe quelle suite de caractères
ORDER BY lifespan DESC;
```

| Fonction | Rôle |
| --- | --- |
| `COUNT(*)`, `SUM(col)`, `AVG(col)` | Nombre de lignes, somme, moyenne |
| `IFNULL(valeur, secours)` | Remplace `NULL` par une valeur de secours |
| `CURDATE()`, `YEAR(date)` | Date du jour, année d'une date |

**Quand s'en servir.** Pour un classement, un total ou une moyenne : fans
par pays, moyenne d'un élève.

**Questions**

- *Dans quel ordre MySQL évalue-t-il une requête ?* — `FROM`, `WHERE`,
  `GROUP BY`, `SELECT`, `ORDER BY`. C'est pour ça qu'un alias du `SELECT` est
  utilisable dans `ORDER BY`, mais pas dans `WHERE`.
- *Pourquoi ne peut-on pas ajouter `band_name` au `SELECT` de la tâche 2 ?* —
  Une ligne « USA » regroupe des dizaines de groupes : MySQL ne saurait pas
  quel nom afficher. Chaque colonne doit être groupée ou agrégée.
- *Comment tester une valeur absente ?* — Avec `IS NULL`. `= NULL` n'est
  jamais vrai.

## 3. Déclencheurs (*triggers*) — tâches 4 et 5

**En bref.** Un déclencheur est du SQL que MySQL exécute tout seul à chaque
`INSERT`, `UPDATE` ou `DELETE` sur une table. Dans son corps, `NEW` est la
ligne après l'écriture et `OLD` la ligne avant.

```sql
CREATE TRIGGER update_stock_after_order
AFTER INSERT ON orders           -- après chaque nouvelle commande
FOR EACH ROW                     -- une fois par ligne insérée
UPDATE items SET quantity = quantity - NEW.number WHERE name = NEW.item_name;
```

```sql
DELIMITER $$                     -- le corps contient des ; : on change le marqueur de fin
CREATE TRIGGER reset_valid_email
BEFORE UPDATE ON users           -- avant l'écriture : on peut encore modifier NEW
FOR EACH ROW
BEGIN
    IF NEW.email <> OLD.email THEN   -- l'adresse a vraiment changé
        SET NEW.valid_email = 0;
    END IF;
END$$
DELIMITER ;                      -- retour au marqueur normal
```

**Quand s'en servir.** Quand une écriture doit toujours en entraîner une
autre (stock, validation), sans dépendre de l'application.

**Questions**

- *Pourquoi un déclencheur plutôt que deux requêtes envoyées par
  l'application ?* — L'écriture et le déclencheur forment une seule
  opération : si l'un échoue, tout est annulé. Une coupure réseau entre deux
  requêtes laisserait les données incohérentes.
- *Différence entre `BEFORE` et `AFTER` ?* — `BEFORE` agit avant l'écriture et
  peut modifier la ligne (`SET NEW.x`). `AFTER` agit après, sur la ligne déjà
  enregistrée, souvent pour modifier une autre table.
- *À quoi sert `DELIMITER` ?* — Le client `mysql` envoie l'instruction dès
  qu'il lit un `;`. `DELIMITER $$` l'empêche de couper le `CREATE` au premier
  `;` du corps.

## 4. Procédures stockées — tâches 6, 7, 12 et 13

**En bref.** Une procédure est un programme SQL enregistré dans la base sous
un nom, et lancé par `CALL`. Elle peut contenir des variables, des
conditions et plusieurs requêtes.

```sql
DROP PROCEDURE IF EXISTS AddBonus;    -- permet de relancer le script
DELIMITER $$
CREATE PROCEDURE AddBonus(IN user_id INT, IN project_name VARCHAR(255), IN score INT)
BEGIN
    DECLARE found_project_id INT;     -- variable locale

    IF NOT EXISTS (SELECT 1 FROM projects WHERE name = project_name) THEN
        INSERT INTO projects (name) VALUES (project_name);  -- crée le projet s'il manque
    END IF;

    SELECT id INTO found_project_id FROM projects WHERE name = project_name;

    INSERT INTO corrections (user_id, project_id, score)
    VALUES (user_id, found_project_id, score);
END$$
DELIMITER ;

CALL AddBonus(1, 'Python is cool', 100);
```

Calculer et enregistrer une moyenne pondérée pour tous les élèves
(tâche 13) :

```sql
UPDATE users                     -- sans WHERE : toutes les lignes
SET average_score = (
    SELECT SUM(corrections.score * projects.weight) / SUM(projects.weight)
    FROM corrections
    JOIN projects ON projects.id = corrections.project_id   -- associe chaque note à son projet
    WHERE corrections.user_id = users.id                    -- l'élève de la ligne en cours
);
```

**Quand s'en servir.** Pour une opération en plusieurs étapes qu'on veut
appeler d'un seul nom : ajouter une correction, recalculer des moyennes.

**Questions**

- *Pourquoi préfixer `corrections.user_id` ?* — Dans une procédure, un nom
  porté à la fois par un paramètre et une colonne désigne le paramètre.
  `WHERE user_id = user_id` serait toujours vrai et prendrait toutes les
  lignes.
- *Qu'est-ce qu'une jointure ?* — `JOIN ... ON` associe à chaque ligne d'une
  table la ligne d'une autre table qui lui correspond, ici la note et le
  poids de son projet.
- *Comment calcule-t-on une moyenne pondérée ?* — Somme des notes × poids,
  divisée par la somme des poids : (91 × 1 + 73 × 2) / 3 = 79.

## 5. Fonctions stockées — tâche 10

**En bref.** Une fonction ressemble à une procédure, mais renvoie une valeur
et s'utilise à l'intérieur d'une requête.

```sql
DROP FUNCTION IF EXISTS SafeDiv;
DELIMITER $$
CREATE FUNCTION SafeDiv(a INT, b INT)
RETURNS FLOAT                    -- type de la valeur renvoyée
DETERMINISTIC                    -- mêmes arguments, même résultat
BEGIN
    IF b = 0 THEN
        RETURN 0;                -- sort de la fonction
    END IF;
    RETURN a / b;
END$$
DELIMITER ;

SELECT SafeDiv(a, b) FROM numbers;
```

**Quand s'en servir.** Pour un calcul réutilisable dans plusieurs requêtes.

**Questions**

- *Différence entre une procédure et une fonction ?* — La procédure se lance
  par `CALL` et agit sur les tables. La fonction renvoie une valeur
  (`RETURNS`, `RETURN`) et s'utilise dans un `SELECT`.
- *Pourquoi `DETERMINISTIC` ?* — Le serveur journalise ses modifications pour
  pouvoir les rejouer. Il exige qu'on déclare si la fonction rend toujours le
  même résultat, sinon il refuse de la créer.
- *Que renvoie `7 / 0` en MySQL ?* — `NULL`, sans erreur. `SafeDiv` renvoie 0
  à la place.

## 6. Vues — tâche 11

**En bref.** Une vue est une requête enregistrée sous un nom, qu'on
interroge comme une table. Elle ne stocke aucune donnée : sa requête est
réexécutée à chaque lecture.

```sql
CREATE OR REPLACE VIEW need_meeting AS     -- OR REPLACE : script relançable
SELECT name
FROM students
WHERE score < 80
AND (last_meeting IS NULL OR last_meeting < SUBDATE(CURDATE(), INTERVAL 1 MONTH));

SELECT * FROM need_meeting;
```

**Quand s'en servir.** Pour écrire une règle de sélection une seule fois et
la partager entre plusieurs applications.

**Questions**

- *Une vue contient-elle des données ?* — Non. Elle est recalculée à chaque
  lecture, donc toujours à jour.
- *Pourquoi des parenthèses autour du `OR` ?* — `AND` est évalué avant `OR`.
  Sans elles, un élève noté 120 sans rendez-vous récent serait convoqué.
- *Que fait `SUBDATE(CURDATE(), INTERVAL 1 MONTH)` ?* — Donne la date d'il y
  a un mois, recalculée chaque jour.

## 7. Index — tâches 8 et 9

**En bref.** Un index est une structure triée (un arbre, *B-tree*) qui
permet de trouver des lignes sans relire toute la table, comme l'index d'un
livre.

```sql
CREATE INDEX idx_name_first ON names (name(1));              -- premier caractère seulement
CREATE INDEX idx_name_first_score ON names (name(1), score); -- initiale, puis score

EXPLAIN SELECT COUNT(name) FROM names WHERE name LIKE 'a%' AND score < 80;
```

Mesuré sur 7,9 millions de lignes : la requête de la tâche 9 passe de
2,28 s à 0,41 s avec l'index composite.

**Quand s'en servir.** Sur les colonnes souvent filtrées d'une grosse table.
Pas partout : chaque index ralentit les écritures, qui doivent le mettre à
jour.

**Questions**

- *Comment savoir si une requête utilise un index ?* — Avec `EXPLAIN` :
  `type ALL` signifie une lecture complète de la table, `type range` et
  `key` montrent l'index utilisé.
- *Pourquoi l'ordre des colonnes compte dans un index composite ?* — L'index
  est trié par la première colonne, puis par la seconde. Il sert pour un
  filtre sur `name`, ou sur `name` et `score`, mais pas sur `score` seul.
- *`LIKE '%a'` peut-il utiliser l'index ?* — Non : le début du nom est
  inconnu, il faut tout relire. `LIKE 'a%'` le peut.

## Glossaire

| Terme | Définition |
| --- | --- |
| Agrégation | Calcul d'une valeur à partir de plusieurs lignes (`SUM`, `AVG`, `COUNT`) |
| Alias (`AS`) | Nom donné à une colonne de résultat |
| `B-tree` | Arbre trié : structure des index |
| Clé étrangère | Colonne dont les valeurs doivent exister dans une autre table |
| Clé primaire | Identifiant unique et non nul de chaque ligne |
| Contrainte | Règle vérifiée par MySQL à chaque écriture |
| Déclencheur | SQL exécuté automatiquement lors d'un `INSERT`, `UPDATE` ou `DELETE` |
| `DELIMITER` | Commande du client qui change le marqueur de fin d'instruction |
| `DETERMINISTIC` | Mêmes arguments, même résultat |
| Docker | Outil qui fait tourner MySQL dans un conteneur isolé |
| Dump | Fichier SQL qui recrée une table et ses données |
| `EXPLAIN` | Montre comment MySQL va exécuter une requête |
| Fonction stockée | Programme enregistré qui renvoie une valeur, utilisé dans une requête |
| Index | Structure triée qui accélère certaines recherches |
| Index composite | Index sur plusieurs colonnes, dans un ordre précis |
| Jointure | Association des lignes de deux tables qui se correspondent |
| `NEW` / `OLD` | Dans un déclencheur : la ligne après / avant l'écriture |
| `NULL` | Absence de valeur |
| Procédure stockée | Programme enregistré, lancé par `CALL` |
| Sous-requête | Requête entre parenthèses à l'intérieur d'une autre |
| Vue | Requête enregistrée, interrogée comme une table |
