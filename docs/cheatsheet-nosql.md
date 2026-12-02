# NoSQL — fiche

Une section par notion du projet : ce que c'est, la syntaxe tirée des
tâches, quand s'en servir, et les questions qu'on peut te poser. Le cours
complet est dans `docs/course-nosql.md`.

## Commandes

Depuis la racine du dépôt, sauf mention contraire.

| But | Commande |
| --- | --- |
| Démarrer MongoDB seul | `docker compose up -d --wait mongo` |
| Exécuter un fichier de commandes | `docker compose exec -T mongo mongo my_db < NoSQL/3-all` |
| Ouvrir le shell interactif | `docker compose exec mongo mongo my_db` (quitter : `exit`) |
| Importer un dump `data/nosql/dump` | `docker compose cp data/nosql/dump mongo:/tmp/dump` puis `docker compose exec mongo mongorestore /tmp/dump` |
| Lancer un test Python (depuis `NoSQL/`) | `../.venv/bin/python 8-main.py` |
| Contrôler le style Python | `.venv/bin/python -m pycodestyle NoSQL/8-all.py` |
| Lire une docstring (depuis `NoSQL/`) | `../.venv/bin/python -c 'print(__import__("8-all").list_all.__doc__)'` |
| Régénérer la fiche ou le cours en PDF | `./scripts/build-cheatsheet-pdf.py docs/cheatsheet-nosql.md` |

Le correcteur lance `cat <fichier> | mongo <base>` : le shell lit le fichier
comme s'il était tapé, puis affiche `bye`. PyMongo n'est installé que dans
`.venv/`.

## Vue d'ensemble des tâches

| Tâche | Fichier | Instruction clé |
| --- | --- | --- |
| 0 | `0-list_databases` | `show dbs` |
| 1 | `1-use_or_create_database` | `use my_db` |
| 2 | `2-insert` | `db.school.insert({ name: "Holberton school" })` |
| 3 | `3-all` | `db.school.find()` |
| 4 | `4-match` | `db.school.find({ name: "Holberton school" })` |
| 5 | `5-count` | `db.school.count()` |
| 6 | `6-update` | `update(filtre, { $set: … }, { multi: true })` |
| 7 | `7-delete` | `db.school.deleteMany({ name: "Holberton school" })` |
| 8 | `8-all.py` | `list(mongo_collection.find())` |
| 9 | `9-insert_school.py` | `insert_one(kwargs).inserted_id` |
| 10 | `10-update_topics.py` | `update_many({"name": name}, {"$set": {"topics": topics}})` |
| 11 | `11-schools_by_topic.py` | `list(mongo_collection.find({"topics": topic}))` |
| 12 | `12-log_stats.py` | `count_documents({"method": "GET", "path": "/status"})` |

## 1. NoSQL et SQL

**En bref.** NoSQL (*Not only SQL*) regroupe les bases qui ne rangent pas
leurs données en tables reliées. MongoDB est une base orientée documents :
chaque enregistrement est un objet de type JSON, sans schéma imposé.

| MySQL | MongoDB |
| --- | --- |
| Base | Base |
| Table | Collection |
| Ligne | Document |
| Colonne | Champ |
| Clé primaire | `_id`, ajouté automatiquement |
| Schéma déclaré à l'avance | Schéma libre, champs variables d'un document à l'autre |
| Jointure (`JOIN`) | Données liées imbriquées dans le même document |

**Quand s'en servir.** NoSQL : données de forme variable, gros volumes à
répartir sur plusieurs serveurs, lecture d'un objet complet en une requête.
SQL : données très reliées entre elles, transactions strictes (banque,
stock).

**Questions**

- *Que signifie ACID ?* — Atomicité (tout ou rien), Cohérence (état valide
  après chaque transaction), Isolation (transactions simultanées sans
  interférence), Durabilité (une transaction validée survit à une panne).
- *Quelles sont les familles de NoSQL ?* — Clé-valeur (Redis), documents
  (MongoDB), colonnes larges (Cassandra), graphes (Neo4j).
- *Qu'est-ce qu'un document ?* — Un objet de paires clé-valeur, qui peut
  contenir des listes et d'autres objets ; MongoDB le stocke en BSON.

## 2. Le shell `mongo` — tâches 0 et 1

**En bref.** Le shell est l'interpréteur de MongoDB, en JavaScript. `show`
et `use` sont des commandes propres au shell. Une base n'est jamais créée
explicitement : elle apparaît à la première insertion.

```
// 1re ligne d'un fichier de commandes : un commentaire
show dbs                  // bases et taille sur le disque
use my_db                 // base courante = my_db, même si elle n'existe pas
db                        // nom de la base courante (test au démarrage)
```

La base peut aussi être passée en argument : `mongo my_db < fichier`. Le
fichier ne contient alors pas de `use`.

**Quand s'en servir.** Pour explorer un serveur et choisir la base de
travail avant les commandes `db.<collection>…`.

**Questions**

- *Pourquoi `my_db` n'apparaît-elle pas dans `show dbs` ?* — Elle est vide :
  rien n'est encore écrit sur le disque.
- *Différence avec MySQL ?* — Pas de `CREATE DATABASE` : `use` suffit, la
  base naît à la première insertion.
- *Pourquoi `bye` à la fin ?* — Le shell lit le fichier par l'entrée
  standard et l'affiche en atteignant la fin.

## 3. CRUD dans le shell — tâches 2 à 7

**En bref.** CRUD : créer, lire, modifier, supprimer. Chaque méthode prend
un filtre, document `{ champ: valeur }` qui joue le rôle du `WHERE` :
égalité exacte, casse comprise, champs non cités ignorés.

```
db.school.insert({ name: "Holberton school" })        // INSERT ; ajoute _id
db.school.find()                                      // SELECT * (filtre vide)
db.school.find({ name: "Holberton school" })          // SELECT … WHERE name = …
db.school.count()                                     // SELECT COUNT(*)
db.school.update(
    { name: "Holberton school" },                     // filtre
    { $set: { address: "972 Mission street" } },      // champ ajouté ou modifié
    { multi: true }                                   // tous, pas seulement le 1er
)
db.school.deleteMany({ name: "Holberton school" })    // DELETE … WHERE …
```

| Famille | Méthodes | Sortie |
| --- | --- | --- |
| Ancienne | `insert`, `update`, `remove`, `count` | `WriteResult({ … })` ou un nombre |
| Récente | `insertOne`, `updateMany`, `deleteMany`, `countDocuments` | `{ "acknowledged" : true, … }` ou un nombre |

La forme de la sortie attendue indique la famille à employer.

**Quand s'en servir.** Pour manipuler des données à la main ou dans un
fichier de commandes : jeu d'essai, correction ponctuelle, vérification.

**Questions**

- *Que fait `update` sans `$set` ?* — Il remplace le document : seuls `_id`
  et les champs donnés subsistent.
- *Que fait `deleteMany({})` ?* — Il vide la collection : `{}` correspond à
  tous les documents.
- *`nMatched` et `nModified` ?* — Documents trouvés, et documents
  réellement changés (0 si la valeur était déjà en place).

## 4. MongoDB en Python — tâches 8 à 12

**En bref.** PyMongo reprend les méthodes du shell en `snake_case`. Une
collection est un objet Python ; un document est un dictionnaire ; `find()`
renvoie un curseur que `list()` transforme en liste.

```python
from pymongo import MongoClient

client = MongoClient('mongodb://127.0.0.1:27017')    # connexion
col = client.my_db.school                            # base my_db, collection school

list(col.find())                                     # tous, [] si vide
col.insert_one(kwargs).inserted_id                   # ObjectId du nouveau document
col.update_many({"name": name}, {"$set": {"topics": topics}})   # clés entre guillemets
list(col.find({"topics": topic}))                    # le tableau contient topic
col.count_documents({"method": "GET", "path": "/status"})       # deux conditions : ET
```

`**kwargs` reçoit les arguments nommés dans un dictionnaire ;
`f(**dico)` déplie un dictionnaire en arguments nommés. Un script place son
code sous `if __name__ == "__main__":` pour ne rien exécuter à l'import.

| Filtre sur `topics` | Résultat |
| --- | --- |
| `{"topics": "Python"}` | Documents dont le tableau contient `"Python"` |
| `{"topics": ["Python"]}` | Documents dont le tableau vaut exactement `["Python"]` |
| `{"topics": {"$in": ["Python", "C"]}}` | Documents qui contiennent l'une des valeurs |

**Quand s'en servir.** Dès qu'un programme doit lire ou écrire dans MongoDB :
API, import de données, statistiques.

**Questions**

- *Pourquoi `list()` autour de `find()` ?* — Un curseur n'a pas de `len()`,
  reste « vrai » même vide et ne se parcourt qu'une fois.
- *Pourquoi `.inserted_id` ?* — `insert_one` renvoie un `InsertOneResult`,
  pas l'identifiant lui-même.
- *Que fait PyMongo si on oublie `$set` dans `update_many` ?* — Il refuse
  (`ValueError`) ; remplacer un document entier passe par `replace_one`.

## Correspondances

| Opération | SQL | Shell `mongo` | PyMongo |
| --- | --- | --- | --- |
| Créer | `INSERT INTO` | `insert`, `insertOne` | `insert_one`, `insert_many` |
| Lire | `SELECT … WHERE` | `find(filtre)` | `find(filtre)` + `list()` |
| Compter | `COUNT(*)` | `count()`, `countDocuments({})` | `count_documents({})` |
| Modifier | `UPDATE … SET` | `update(…, { $set }, { multi: true })` | `update_many(…, {"$set": …})` |
| Supprimer | `DELETE … WHERE` | `deleteMany(filtre)` | `delete_many(filtre)` |

## Glossaire

| Terme | Définition |
| --- | --- |
| ACID | Atomicité, Cohérence, Isolation, Durabilité : garanties d'une transaction |
| BSON | *Binary JSON* : format binaire et typé dans lequel MongoDB stocke ses documents |
| Casse | Distinction entre majuscules et minuscules |
| Collection | Ensemble de documents, équivalent d'une table |
| Création paresseuse | Création différée au premier usage réel : la base apparaît à la première insertion |
| CRUD | *Create, Read, Update, Delete* : les quatre opérations sur des données |
| Curseur | Résultat de `find()`, lu au fur et à mesure et parcourable une seule fois |
| Document | Enregistrement MongoDB : objet de paires clé-valeur |
| Dump | Copie exportée d'une base, réimportée avec `mongorestore` |
| Entrée standard | Flux qu'un programme lit au clavier, ou depuis un fichier redirigé |
| Filtre | Document qui sélectionne des documents, équivalent du `WHERE` |
| JSON | *JavaScript Object Notation* : format texte `{ "clé": valeur }` |
| `**kwargs` | Arguments nommés d'un appel, reçus sous forme de dictionnaire |
| Méthode HTTP | Verbe d'une requête web : `GET` lit, `POST` envoie, `DELETE` supprime |
| Nginx | Serveur web qui consigne chaque requête dans un journal |
| NoSQL | *Not only SQL* : bases qui ne reposent pas sur des tables reliées |
| `ObjectId` | Identifiant unique de 12 octets généré par MongoDB pour `_id` |
| Obsolète | Encore accepté, mais remplacé et destiné à disparaître |
| Opérateur | Mot-clé MongoDB préfixé par `$`, comme `$set` ou `$in` |
| PyMongo | Pilote officiel qui permet à Python de communiquer avec MongoDB |
| Schéma | Liste des champs et de leurs types, imposée ou non par la base |
| Shell `mongo` | Interpréteur en ligne de commande de MongoDB, en JavaScript |
| Tableau | Liste de valeurs stockée dans un seul champ d'un document |
| Upsert | *Update or insert* : modifie, ou insère si rien ne correspond |
