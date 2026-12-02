# MySQL advanced — cours

Ce cours reprend les notions du projet MySQL advanced dans l'ordre où il
faut les comprendre, avec les exemples des tâches. La fiche
`docs/cheatsheet-mysql-advanced.md` en est le résumé à garder sous la main.

## Avant de commencer

**Objectifs du projet.** À la fin, tu dois savoir expliquer sans aide :

- comment créer une table avec des contraintes ;
- comment regrouper des lignes et calculer des totaux ou des moyennes ;
- comment accélérer une requête avec un index, et à quel prix ;
- ce que sont une procédure stockée et une fonction stockée, et comment les
  écrire ;
- ce qu'est une vue ;
- ce qu'est un déclencheur (*trigger*) et quand il s'exécute.

**Comment lire ce cours.** Les rappels d'abord, si une notion de base te
manque. Chaque chapitre se termine par les erreurs fréquentes. Toutes les
erreurs citées ont été reproduites sur MySQL 8.0, avec leur message exact.
L'auto-évaluation, à la fin, sert à vérifier que tout est acquis.

## Rappels — les bases à avoir

### Base, table, ligne, colonne

Une base relationnelle range ses données dans des **tables**. Une table a
des **colonnes**, chacune avec un **type**, et contient des **lignes**.

| Type | Contenu | Exemple |
| --- | --- | --- |
| `INT` | Nombre entier | `42` |
| `FLOAT` | Nombre à virgule | `79.5` |
| `VARCHAR(255)` | Texte de 255 caractères au plus | `'Holberton'` |
| `DATE` | Date | `'2024-01-31'` |
| `ENUM('US', 'CO')` | Une valeur parmi une liste | `'US'` |

### Les quatre requêtes de base

```sql
INSERT INTO users (email, name) VALUES ('bob@dylan.com', 'Bob');  -- créer
SELECT email, name FROM users WHERE name = 'Bob';                 -- lire
UPDATE users SET name = 'Robert' WHERE email = 'bob@dylan.com';   -- modifier
DELETE FROM users WHERE email = 'bob@dylan.com';                  -- supprimer
```

Ces quatre opérations s'appellent **CRUD** (*Create, Read, Update,
Delete*). Un `UPDATE` ou un `DELETE` sans `WHERE` touche **toutes** les
lignes de la table.

### `NULL`

`NULL` signifie « pas de valeur ». Ce n'est ni `0` ni un texte vide. Toute
comparaison avec `NULL` donne `NULL`, jamais vrai : on teste une absence de
valeur avec `IS NULL` ou `IS NOT NULL`.

### Exécuter du SQL dans ce dépôt

- MySQL 8.0 tourne dans un **conteneur** Docker, démarré par
  `docker compose up -d --wait`.
- `./scripts/run-sql.sh <fichier.sql> holberton` envoie un fichier au
  client `mysql` du conteneur, sur la base `holberton`.
- phpMyAdmin, à l'adresse <http://127.0.0.1:8081>, affiche les tables dans
  le navigateur.

## Chapitre 1 — Tables et contraintes

### Le principe

Une **contrainte** est une règle que MySQL vérifie à chaque écriture. Une
insertion ou une modification qui la viole est refusée, quelle que soit
l'application qui écrit. C'est la base, et non le code, qui garantit la
règle.

```sql
CREATE TABLE IF NOT EXISTS users (                       -- rien si la table existe
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,          -- numéro attribué par MySQL
    email VARCHAR(255) NOT NULL UNIQUE,                  -- obligatoire, sans doublon
    name VARCHAR(255),                                   -- facultatif
    country ENUM('US', 'CO', 'TN') NOT NULL DEFAULT 'US' -- liste fermée, US par défaut
);
```

### Les contraintes du projet

| Contrainte | Effet | Message en cas de violation |
| --- | --- | --- |
| `NOT NULL` | Valeur obligatoire | `Field 'email' doesn't have a default value` |
| `UNIQUE` | Pas de doublon | `Duplicate entry 'bob@dylan.com' for key 'users.email'` |
| `PRIMARY KEY` | Identifiant de la ligne : unique et jamais nul | Comme `UNIQUE` |
| `AUTO_INCREMENT` | MySQL attribue le numéro suivant | — |
| `DEFAULT` | Valeur prise quand l'`INSERT` omet la colonne | — |
| `ENUM(...)` | Une valeur parmi une liste | `Data truncated for column 'country'` |

Une **clé étrangère** (`FOREIGN KEY … REFERENCES`) impose en plus qu'une
valeur existe dans une autre table, par exemple que `corrections.user_id`
désigne un élève existant.

### `IF NOT EXISTS`

`CREATE TABLE IF NOT EXISTS` ne fait rien si la table existe déjà : le
script peut être relancé sans erreur. Il ne modifie pas une table existante
pour autant.

### Erreurs fréquentes

- Contrôler l'unicité dans le code au lieu de la table : deux programmes, ou
  deux requêtes simultanées, peuvent alors créer un doublon.
- Croire que `UNIQUE` et `PRIMARY KEY` sont identiques : une seule clé
  primaire par table, jamais nulle ; plusieurs `UNIQUE` possibles.

## Chapitre 2 — Regrouper et calculer

### Les fonctions d'agrégation

Une **agrégation** calcule une seule valeur à partir de plusieurs lignes.

| Fonction | Calcul |
| --- | --- |
| `COUNT(*)` | Nombre de lignes |
| `SUM(col)` | Somme |
| `AVG(col)` | Moyenne |
| `MIN(col)`, `MAX(col)` | Plus petite, plus grande valeur |

### `GROUP BY`

`GROUP BY` forme un groupe par valeur distincte d'une colonne, puis calcule
l'agrégation dans chaque groupe (tâche 2) :

```sql
SELECT origin, SUM(fans) AS nb_fans    -- AS : alias de la colonne calculée
FROM metal_bands
GROUP BY origin                        -- un groupe par pays
ORDER BY nb_fans DESC;                 -- du plus grand total au plus petit
```

Chaque colonne du `SELECT` doit être soit groupée, soit agrégée. Sinon,
MySQL ne sait pas quelle valeur afficher pour le groupe, et refuse.

### Filtrer et calculer ligne par ligne

```sql
SELECT band_name, IFNULL(split, 2024) - formed AS lifespan   -- tâche 3
FROM metal_bands
WHERE style LIKE '%Glam rock%'                               -- % : n'importe quel texte
ORDER BY lifespan DESC;
```

- `LIKE` compare à un motif : `%` remplace n'importe quelle suite de
  caractères, `_` un seul caractère.
- `IFNULL(valeur, secours)` remplace `NULL` par une valeur de secours : un
  groupe toujours actif n'a pas d'année de séparation.

### L'ordre d'évaluation d'une requête

MySQL n'évalue pas une requête dans l'ordre où on l'écrit :

| Étape | Clause | Rôle |
| --- | --- | --- |
| 1 | `FROM` | Choisir la table |
| 2 | `WHERE` | Garder les lignes qui conviennent |
| 3 | `GROUP BY` | Former les groupes |
| 4 | `SELECT` | Calculer les colonnes et leurs alias |
| 5 | `ORDER BY` | Trier le résultat |

Un alias défini dans le `SELECT` est donc utilisable dans `ORDER BY`, mais
pas dans `WHERE`, évalué avant lui.

### Erreurs fréquentes

- **`= NULL`** : `WHERE name = NULL` renvoie 0 ligne même quand des noms
  sont absents ; `WHERE name IS NULL` les trouve.
- **Colonne non groupée** : `SELECT country, name, COUNT(*) … GROUP BY
  country` est refusé (`… is not in GROUP BY clause … only_full_group_by`).
- **Alias dans `WHERE`** : `SELECT email AS mail … WHERE mail LIKE 'b%'`
  donne `Unknown column 'mail' in 'where clause'`.
- **Division par zéro** : `7 / 0` renvoie `NULL`, sans erreur.

## Chapitre 3 — Index

### Le principe

Sans index, MySQL lit toute la table pour trouver les lignes qui
conviennent. Un **index** est une structure triée, un arbre appelé
**B-tree**, qui mène directement aux bonnes lignes, comme l'index à la fin
d'un livre.

```sql
CREATE INDEX idx_name_first ON names (name(1));               -- tâche 8
CREATE INDEX idx_name_first_score ON names (name(1), score);  -- tâche 9
```

- `name(1)` indexe seulement le **premier caractère** : un index plus petit,
  suffisant pour chercher par initiale.
- Un **index composite** porte sur plusieurs colonnes, triées d'abord par la
  première, puis par la seconde. Il sert pour un filtre sur `name`, ou sur
  `name` et `score`, mais pas sur `score` seul.

### Mesurer avec `EXPLAIN`

```sql
EXPLAIN SELECT COUNT(name) FROM names WHERE name LIKE 'a%' AND score < 80;
```

`EXPLAIN` montre comment MySQL compte exécuter la requête. `type: ALL`
signifie une lecture complète de la table ; `type: range` et la colonne
`key` montrent l'index utilisé. Mesuré pendant le projet, sur 7,9 millions
de lignes : la requête de la tâche 9 passe de 2,28 s à 0,41 s avec l'index
composite.

### Le coût d'un index

Chaque `INSERT`, `UPDATE` ou `DELETE` doit aussi mettre l'index à jour. Un
index se pose donc sur les colonnes souvent filtrées d'une grosse table,
pas partout.

### Erreurs fréquentes

- **Motif qui commence par `%`** : `LIKE '%a'` ne peut pas utiliser l'index,
  puisque le début du texte est inconnu ; `LIKE 'a%'` le peut.
- **Mauvais ordre dans un index composite** : un index `(score, name)` ne
  sert pas une recherche par initiale.

## Chapitre 4 — Procédures et fonctions stockées

### `DELIMITER`

Le client `mysql` envoie une instruction au serveur dès qu'il lit un `;`.
Or le corps d'une procédure contient plusieurs `;`. `DELIMITER $$` change
le marqueur de fin le temps de la définition, puis `DELIMITER ;` le
rétablit :

```sql
DELIMITER $$
CREATE PROCEDURE Exemple()
BEGIN
    SELECT 1;        -- ce ; ne termine plus l'instruction
END$$                -- c'est $$ qui la termine
DELIMITER ;
```

### Procédure stockée

Une **procédure** est un programme SQL enregistré dans la base sous un nom,
et lancé par `CALL` (tâche 6) :

```sql
DROP PROCEDURE IF EXISTS AddBonus;    -- permet de relancer le script
DELIMITER $$
CREATE PROCEDURE AddBonus(IN user_id INT, IN project_name VARCHAR(255), IN score INT)
BEGIN
    DECLARE found_project_id INT;     -- variable locale

    IF NOT EXISTS (SELECT 1 FROM projects WHERE name = project_name) THEN
        INSERT INTO projects (name) VALUES (project_name);   -- projet créé s'il manque
    END IF;

    SELECT id INTO found_project_id FROM projects WHERE name = project_name;

    INSERT INTO corrections (user_id, project_id, score)
    VALUES (user_id, found_project_id, score);
END$$
DELIMITER ;

CALL AddBonus(1, 'Python is cool', 100);
```

| Élément | Rôle |
| --- | --- |
| `IN` | Paramètre d'entrée, fourni par l'appel |
| `DECLARE` | Variable locale, déclarée en tête du bloc |
| `IF … THEN … END IF` | Condition |
| `EXISTS (sous-requête)` | Vrai si la sous-requête renvoie au moins une ligne |
| `SELECT … INTO variable` | Range le résultat d'une requête dans une variable |

### Sous-requête et jointure

Une **sous-requête** est une requête entre parenthèses à l'intérieur d'une
autre. Une **jointure** (`JOIN … ON`) associe à chaque ligne d'une table la
ligne correspondante d'une autre table. Les tâches 12 et 13 combinent les
deux pour calculer une **moyenne pondérée** :

```sql
UPDATE users
SET average_score = (
    SELECT SUM(corrections.score * projects.weight) / SUM(projects.weight)
    FROM corrections
    JOIN projects ON projects.id = corrections.project_id   -- poids du projet de chaque note
    WHERE corrections.user_id = users.id                    -- l'élève de la ligne en cours
);
```

Moyenne pondérée : somme des notes multipliées par leur poids, divisée par
la somme des poids. Avec 91 (poids 1) et 73 (poids 2) :
(91 × 1 + 73 × 2) / 3 = 79.

### Fonction stockée

Une **fonction** renvoie une valeur et s'utilise dans une requête (tâche 10) :

```sql
DROP FUNCTION IF EXISTS SafeDiv;
DELIMITER $$
CREATE FUNCTION SafeDiv(a INT, b INT)
RETURNS FLOAT                    -- type de la valeur renvoyée
DETERMINISTIC                    -- mêmes arguments, même résultat
BEGIN
    IF b = 0 THEN
        RETURN 0;
    END IF;
    RETURN a / b;
END$$
DELIMITER ;

SELECT SafeDiv(a, b) FROM numbers;
```

MySQL 8 enregistre ses modifications dans un **journal binaire**, qui sert à
les rejouer sur une autre machine. Il exige donc qu'une fonction déclare si
elle renvoie toujours le même résultat : sans `DETERMINISTIC`, la création
est refusée.

### Procédure ou fonction

| | Procédure | Fonction |
| --- | --- | --- |
| Appel | `CALL Nom(…)` | Dans une requête : `SELECT Nom(…)` |
| Valeur renvoyée | Aucune | Une seule, avec `RETURN` |
| Usage | Agir sur les tables, en plusieurs étapes | Calcul réutilisable |

### Erreurs fréquentes

- **`DELIMITER` oublié** : la définition est coupée au premier `;` et MySQL
  répond par deux erreurs de syntaxe (`ERROR 1064`).
- **Paramètre homonyme d'une colonne** : dans une procédure dont le
  paramètre s'appelle `user_id`, `WHERE user_id = user_id` compare le
  paramètre à lui-même. Testé : 3 lignes comptées au lieu de 2. Il faut
  préfixer la colonne : `corrections.user_id = user_id`.
- **Script non relançable** : sans `DROP PROCEDURE IF EXISTS`, une seconde
  exécution échoue (`PROCEDURE … already exists`).
- **Fonction sans `DETERMINISTIC`** : `ERROR 1418 … binary logging is
  enabled`.

## Chapitre 5 — Déclencheurs

### Le principe

Un **déclencheur** (*trigger*) est du SQL que MySQL exécute tout seul lors
d'un `INSERT`, d'un `UPDATE` ou d'un `DELETE` sur une table, une fois par
ligne concernée.

```sql
CREATE TRIGGER update_stock_after_order   -- tâche 4
AFTER INSERT ON orders                    -- après chaque nouvelle commande
FOR EACH ROW                              -- une fois par ligne insérée
UPDATE items SET quantity = quantity - NEW.number WHERE name = NEW.item_name;
```

```sql
DELIMITER $$                              -- tâche 5
CREATE TRIGGER reset_valid_email
BEFORE UPDATE ON users                    -- avant l'écriture
FOR EACH ROW
BEGIN
    IF NEW.email <> OLD.email THEN        -- l'adresse a vraiment changé
        SET NEW.valid_email = 0;
    END IF;
END$$
DELIMITER ;
```

### `NEW`, `OLD`, `BEFORE`, `AFTER`

- `NEW` est la ligne après l'écriture, `OLD` la ligne avant. Un `INSERT`
  n'a que `NEW`, un `DELETE` que `OLD`.
- `BEFORE` agit avant l'écriture et peut encore modifier la ligne avec
  `SET NEW.colonne = …`.
- `AFTER` agit sur la ligne déjà enregistrée, souvent pour modifier une
  autre table. Il ne peut plus changer `NEW`.

### Une seule opération

L'écriture et son déclencheur forment un tout. Testé : avec une contrainte
qui interdit un stock négatif, une commande de 50 pommes pour un stock de 7
échoue, et **la commande elle-même n'est pas enregistrée**. Deux requêtes
envoyées séparément par l'application n'auraient pas cette garantie.

### Erreurs fréquentes

- **`SET NEW` dans un déclencheur `AFTER`** : refusé (`Updating of NEW row
  is not allowed in after trigger`).
- **Comparer sans `OLD`** : sans `NEW.email <> OLD.email`, toute
  modification de la ligne invaliderait l'adresse, même un changement de
  nom.

## Chapitre 6 — Vues

### Le principe

Une **vue** est une requête enregistrée sous un nom, qu'on interroge comme
une table. Elle ne stocke aucune donnée : sa requête est réexécutée à chaque
lecture, donc toujours à jour (tâche 11).

```sql
CREATE OR REPLACE VIEW need_meeting AS     -- OR REPLACE : script relançable
SELECT name
FROM students
WHERE score < 80
AND (last_meeting IS NULL OR last_meeting < SUBDATE(CURDATE(), INTERVAL 1 MONTH));

SELECT * FROM need_meeting;
```

`SUBDATE(CURDATE(), INTERVAL 1 MONTH)` donne la date d'il y a un mois,
recalculée chaque jour.

### Priorité de `AND` sur `OR`

`AND` est évalué avant `OR`. Testé avec Bob (note 120, dernier rendez-vous
en 2020), Ann (note 50, aucun rendez-vous) et Tom (note 50, rendez-vous
aujourd'hui) :

| Condition | Élèves renvoyés |
| --- | --- |
| Avec parenthèses autour du `OR` | Ann |
| Sans parenthèses | Ann, Bob : Bob est convoqué malgré sa note de 120 |

Toujours dans ce test, passer la note d'Ann à 90 la fait disparaître de la
vue sans rien recréer : la vue relit la table à chaque fois.

### Erreurs fréquentes

- Oublier les parenthèses autour d'un `OR` combiné à un `AND`.
- Croire qu'une vue est une copie : elle ne contient aucune donnée propre.

## Récapitulatif

| Notion | Instruction | Tâches |
| --- | --- | --- |
| Contrainte | `NOT NULL`, `UNIQUE`, `PRIMARY KEY`, `ENUM`, `DEFAULT` | 0, 1 |
| Agrégation | `GROUP BY` + `SUM`, `AVG`, `COUNT` | 2, 3 |
| Déclencheur | `CREATE TRIGGER … BEFORE/AFTER … FOR EACH ROW` | 4, 5 |
| Procédure | `CREATE PROCEDURE …` puis `CALL` | 6, 7, 12, 13 |
| Index | `CREATE INDEX … ON table (colonnes)`, `EXPLAIN` | 8, 9 |
| Fonction | `CREATE FUNCTION … RETURNS … DETERMINISTIC` | 10 |
| Vue | `CREATE OR REPLACE VIEW … AS SELECT` | 11 |

## Auto-évaluation

### Questions

- Q1. Pourquoi poser `UNIQUE` sur une colonne plutôt que vérifier dans le
  code ?
- Q2. Différence entre `PRIMARY KEY` et `UNIQUE` ?
- Q3. Pourquoi `WHERE name = NULL` ne renvoie-t-il rien ?
- Q4. Pourquoi un alias du `SELECT` est-il refusé dans `WHERE` ?
- Q5. Qu'est-ce qu'un index, et que coûte-t-il ?
- Q6. Un index `(name(1), score)` sert-il une recherche sur `score` seul ?
- Q7. À quoi sert `DELIMITER` ?
- Q8. Différence entre une procédure et une fonction ?
- Q9. Pourquoi MySQL exige-t-il `DETERMINISTIC` ?
- Q10. Que désignent `NEW` et `OLD` dans un déclencheur ?
- Q11. Une vue contient-elle des données ?
- Q12. Calcule la moyenne pondérée de 80 (poids 1) et 50 (poids 2).

### Réponses

- R1. La base garantit la règle quel que soit le programme qui écrit, même
  en cas de bug ou d'écritures simultanées.
- R2. Une seule clé primaire par table, jamais `NULL`, elle identifie la
  ligne ; plusieurs `UNIQUE` sont possibles.
- R3. Toute comparaison avec `NULL` donne `NULL`, jamais vrai ; il faut
  `IS NULL`.
- R4. `WHERE` est évalué avant le `SELECT`, où l'alias est défini.
- R5. Une structure triée (B-tree) qui évite de lire toute la table ; chaque
  écriture doit la mettre à jour.
- R6. Non : l'index est trié d'abord par l'initiale du nom.
- R7. À empêcher le client de couper la définition au premier `;` du corps.
- R8. La procédure se lance par `CALL` et agit sur les tables ; la fonction
  renvoie une valeur et s'utilise dans une requête.
- R9. Le journal binaire rejoue les modifications : il doit savoir si la
  fonction donne toujours le même résultat.
- R10. La ligne après l'écriture et la ligne avant.
- R11. Non : sa requête est réexécutée à chaque lecture.
- R12. (80 × 1 + 50 × 2) / 3 = 60.
