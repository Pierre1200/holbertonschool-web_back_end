# NoSQL — fiche

Une section par notion du projet : ce que c'est, la syntaxe tirée des
tâches, quand s'en servir, et les questions qu'on peut te poser.

## Utiliser MongoDB dans ce projet

| But | Commande, depuis la racine du dépôt |
| --- | --- |
| Démarrer MongoDB seul | `docker compose up -d --wait mongo` |
| Exécuter un fichier de tâche | `docker compose exec -T mongo mongo < NoSQL/0-list_databases` |
| Ouvrir le shell interactif | `docker compose exec mongo mongo` (quitter : `exit`) |
| Régénérer cette fiche en PDF | `./scripts/build-cheatsheet-pdf.py docs/cheatsheet-nosql.md` |
| Importer un dump (dossier `data/nosql/dump`) | `docker compose cp data/nosql/dump mongo:/tmp/dump && docker compose exec mongo mongorestore /tmp/dump` |
| Lancer un test Python (depuis `NoSQL/`) | `../.venv/bin/python 8-main.py` |
| Contrôler le style d'une tâche Python | `.venv/bin/python -m pycodestyle NoSQL/8-all.py` |
| Lire la documentation d'une fonction (depuis `NoSQL/`) | `../.venv/bin/python -c 'print(__import__("8-all").list_all.__doc__)'` |

Le correcteur lance `cat <fichier> | mongo` : le shell lit le fichier ligne
par ligne, comme s'il était tapé, puis affiche `bye`.

PyMongo n'est installé que dans `.venv/` : `./8-main.py` lancé avec le
Python du système échoue sur `import pymongo`.

## 1. NoSQL et SQL

**En bref.** NoSQL (*Not only SQL*) regroupe les bases qui ne rangent pas
leurs données en tables reliées. MongoDB est une base orientée documents :
chaque enregistrement est un objet JSON, sans schéma imposé.

| MySQL | MongoDB |
| --- | --- |
| Table | Collection |
| Ligne | Document |
| Colonne | Champ |
| Clé primaire | `_id`, ajouté automatiquement |
| Schéma déclaré à l'avance | Schéma libre, champs variables d'un document à l'autre |
| Jointure (`JOIN`) | Données liées imbriquées dans le même document |

Une base ou une collection n'a pas besoin d'être créée : elle apparaît à la
première insertion.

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

## 2. Lister les bases — tâche 0

**En bref.** `show` est une commande d'aide du shell `mongo`, pas du
JavaScript : elle n'existe que dans l'interpréteur. `show dbs` affiche chaque
base avec sa taille sur le disque.

```
// Tâche 0 : liste de toutes les bases de données   ← 1re ligne : commentaire
show dbs                  // une commande par ligne, sans « ; »
```

| Base | Rôle |
| --- | --- |
| `admin` | Utilisateurs et droits |
| `config` | Fonctionnement réparti sur plusieurs serveurs |
| `local` | Données propres à ce serveur |

**Quand s'en servir.** Pour voir ce que contient un serveur avant de choisir
une base de travail.

**Questions**

- *Pourquoi ma base n'apparaît-elle pas ?* — Une base vide n'existe pas
  encore : elle n'est créée qu'à la première insertion.
- *Peut-on écrire `show dbs` dans un script Python ?* — Non, c'est une
  commande du shell ; PyMongo passe par `list_database_names()`.
- *Pourquoi la tâche affiche-t-elle `bye` ?* — Le shell lit le fichier par
  l'entrée standard et l'affiche en atteignant la fin.

## 3. Sélectionner ou créer une base — tâche 1

**En bref.** `use` change la base courante, désignée ensuite par la variable
`db`. Aucune commande de création : la base n'existe sur le disque qu'à la
première insertion (création paresseuse).

```
use my_db                 // base courante = my_db ; répond « switched to db my_db »
db                        // affiche le nom de la base courante
```

**Quand s'en servir.** Au début de tout script qui lit ou écrit dans une base
précise, avant les commandes `db.<collection>…`.

**Questions**

- *Quelle différence avec MySQL ?* — MySQL exige `CREATE DATABASE` avant
  `USE` ; MongoDB crée la base d'elle-même à la première insertion.
- *Pourquoi `my_db` n'apparaît-elle pas dans `show dbs` ?* — Elle est encore
  vide : rien n'a été écrit sur le disque.
- *Que vaut `db` ?* — La base courante : `test` au démarrage du shell, puis
  celle choisie par `use`.

## 4. Insérer un document — tâche 2

**En bref.** `db.<collection>.insert(<document>)` ajoute un document à une
collection, créée au passage si elle n'existe pas. MongoDB ajoute un champ
`_id` unique de type `ObjectId`.

```
db.school.insert({ name: "Holberton school" })   // collection school de la base courante
// → WriteResult({ "nInserted" : 1 })              nombre de documents insérés
```

La base est passée en argument : `mongo my_db < 2-insert`. Le fichier ne
contient donc pas de `use`.

**Quand s'en servir.** Pour ajouter des données depuis le shell : jeu
d'essai, correction ponctuelle, script d'initialisation.

**Questions**

- *Que se passe-t-il si on relance le script ?* — Un second document
  identique est inséré : rien n'impose l'unicité de `name`.
- *D'où vient `_id` ?* — MongoDB le génère s'il est absent : c'est la clé
  primaire du document.
- *Pourquoi `insert` et pas `insertOne` ?* — Les deux insèrent ;
  `insertOne` affiche `acknowledged` et `insertedId` au lieu du
  `WriteResult` attendu par l'énoncé.

## 5. Lister tous les documents — tâche 3

**En bref.** `db.<collection>.find(<filtre>)` lit les documents d'une
collection. Sans filtre, elle les renvoie tous, un par ligne en JSON.

```
db.school.find()          // équivalent de SELECT * FROM school
```

**Quand s'en servir.** Pour consulter le contenu d'une collection ; avec un
filtre, pour n'en garder qu'une partie (tâche suivante).

**Questions**

- *Que renvoie `find()` sur une collection vide ou absente ?* — Rien, sans
  erreur.
- *Quel équivalent SQL ?* — `SELECT * FROM school` ; le filtre de `find`
  joue le rôle du `WHERE`.
- *À quoi sert `.pretty()` ?* — Il indente les documents trop longs pour
  tenir sur une ligne ; un document court reste identique.

## 6. Filtrer les documents — tâche 4

**En bref.** Le filtre passé à `find` est un document : `{ champ: valeur }`
garde les documents dont le champ vaut exactement cette valeur, casse
comprise. Les autres champs du document ne comptent pas.

```
db.school.find({ name: "Holberton school" })   // WHERE name = 'Holberton school'
```

**Quand s'en servir.** Dès qu'on cherche des documents précis plutôt que
toute la collection.

**Questions**

- *`"Holberton School"` est-il renvoyé ?* — Non : l'égalité tient compte des
  majuscules.
- *Un document avec un champ `city` en plus est-il renvoyé ?* — Oui : le
  filtre ne teste que les champs qu'il cite.
- *Pourquoi `:` et pas `=` ?* — Le filtre est un objet JavaScript ; `=`
  provoque une `SyntaxError`.

## 7. Compter les documents — tâche 5

**En bref.** `db.<collection>.count(<filtre>)` renvoie le nombre de
documents, calculé par le serveur. Sans filtre, il compte toute la
collection.

```
db.school.count()                              // SELECT COUNT(*) FROM school
db.school.count({ name: "Holberton school" })  // avec un filtre, comme find
```

**Quand s'en servir.** Pour connaître une taille sans récupérer les
documents : statistiques, vérification après une insertion.

**Questions**

- *`count()` ou `countDocuments({})` ?* — Même résultat ; `count()` est
  obsolète dans les versions récentes, `countDocuments` exige un filtre.
- *Et sur une collection absente ?* — `0`, sans erreur.
- *Que fait `db.school.count` sans parenthèses ?* — Il affiche le code de la
  fonction au lieu de l'appeler.

## 8. Modifier des documents — tâche 6

**En bref.** `update(<filtre>, <modification>, <options>)` modifie les
documents qui correspondent au filtre. `$set` ajoute ou change un champ sans
toucher aux autres ; `multi: true` étend la modification à tous les
documents trouvés.

```
db.school.update(
    { name: "Holberton school" },                  // filtre : WHERE
    { $set: { address: "972 Mission street" } },   // SET address = …
    { multi: true }                                // tous, pas seulement le 1er
)
// → WriteResult({ "nMatched" : 1, "nUpserted" : 0, "nModified" : 1 })
```

| Compteur | Sens |
| --- | --- |
| `nMatched` | Documents trouvés par le filtre |
| `nModified` | Documents réellement changés |
| `nUpserted` | Documents créés faute de correspondance (option `upsert`) |

**Quand s'en servir.** Pour corriger ou compléter des documents existants
sans les réécrire.

**Questions**

- *Que se passe-t-il sans `$set` ?* — Le document est remplacé : seuls
  `_id` et les champs donnés subsistent.
- *Et sans `multi: true` ?* — Seul le premier document trouvé est modifié.
- *Pourquoi `nModified` vaut 0 à la relance ?* — La valeur est déjà en
  place : rien ne change.

## 9. Supprimer des documents — tâche 7

**En bref.** `deleteMany(<filtre>)` supprime définitivement tous les
documents qui correspondent au filtre ; `deleteOne` s'arrête au premier.

```
db.school.deleteMany({ name: "Holberton school" })   // DELETE FROM school WHERE …
// → { "acknowledged" : true, "deletedCount" : 1 }
```

| Famille | Méthodes | Sortie |
| --- | --- | --- |
| Ancienne | `insert`, `update`, `remove` | `WriteResult({ … })` |
| Récente | `insertOne`, `updateMany`, `deleteMany`… | `{ "acknowledged" : true, … }` |

La forme de la sortie attendue indique la famille à employer.

**Quand s'en servir.** Pour retirer des documents précis ; toujours avec un
filtre vérifié d'abord par `find`.

**Questions**

- *Que fait `deleteMany({})` ?* — Il vide toute la collection : `{}`
  correspond à tous les documents.
- *Et `deleteMany()` sans argument ?* — Refusé avec une erreur : rien n'est
  supprimé.
- *`deleteOne` ou `deleteMany` ?* — `deleteOne` ne supprime que le premier
  document trouvé.

## 10. Lire une collection en Python — tâche 8

**En bref.** PyMongo reprend les méthodes du shell avec la même logique.
`find()` renvoie un curseur, lu au fur et à mesure ; `list()` le parcourt
et renvoie une vraie liste de dictionnaires.

```python
client = MongoClient('mongodb://127.0.0.1:27017')   # connexion au serveur
school = client.my_db.school                         # base my_db, collection school
return list(mongo_collection.find())                 # [] si la collection est vide
```

**Quand s'en servir.** Dès qu'un programme Python doit lire ou écrire dans
MongoDB : API, script d'import, statistiques.

**Questions**

- *Pourquoi `list()` ?* — `find()` renvoie un curseur : pas de `len()`,
  toujours « vrai » même vide, et parcourable une seule fois.
- *Sous quelle forme arrive un document ?* — Un dictionnaire Python ;
  `_id` est un objet `ObjectId`.
- *Que renvoie la fonction sur une collection vide ?* — `[]`, sans test
  particulier.

## 11. Insérer en Python — tâche 9

**En bref.** `**kwargs` range les arguments nommés reçus dans un
dictionnaire, qui a déjà la forme d'un document. `insert_one` l'insère et
renvoie un objet résultat dont `inserted_id` contient le `_id` créé.

```python
def insert_school(mongo_collection, **kwargs):   # name="UCSF" → {'name': 'UCSF'}
    return mongo_collection.insert_one(kwargs).inserted_id   # ObjectId du document
```

| Shell `mongo` | PyMongo 4 |
| --- | --- |
| `insert` | `insert_one`, `insert_many` (`insert` n'existe plus) |
| `update` + `multi: true` | `update_many` |
| `count` | `count_documents` |

**Quand s'en servir.** Pour une fonction d'insertion dont les champs varient
d'un appel à l'autre.

**Questions**

- *Que contient `kwargs` ?* — Un dictionnaire `{nom: valeur}` des arguments
  nommés de l'appel.
- *Pourquoi `.inserted_id` ?* — `insert_one` renvoie un `InsertOneResult`,
  pas l'identifiant lui-même.
- *Et sans aucun argument nommé ?* — Un document vide est inséré, avec son
  seul `_id`.

## 12. Modifier en Python — tâche 10

**En bref.** `update_many(<filtre>, <modification>)` modifie tous les
documents trouvés. `$set` remplace la valeur du champ, tableau compris ; en
Python, les clés sont des chaînes : `"$set"`, entre guillemets.

```python
mongo_collection.update_many({"name": name}, {"$set": {"topics": topics}})
# topics = ["iOS"] remplace entièrement la liste précédente
```

| Opérateur | Effet sur `topics: ["AI"]` avec la valeur `"iOS"` |
| --- | --- |
| `$set` (avec `["iOS"]`) | `["iOS"]` : remplacement |
| `$push` | `["AI", "iOS"]` : ajout en fin de tableau |

**Quand s'en servir.** Pour mettre à jour un ou plusieurs champs de
documents existants depuis un programme Python.

**Questions**

- *`update_one` ou `update_many` ?* — `update_one` ne modifie que le premier
  document trouvé.
- *Que se passe-t-il sans `$set` ?* — PyMongo refuse (`ValueError`) ; pour
  remplacer un document entier, `replace_one`.
- *Et si aucun document ne porte ce nom ?* — Rien n'est modifié, sans
  erreur.

## 13. Chercher dans un tableau — tâche 11

**En bref.** Filtrer un champ-tableau avec une seule valeur garde les
documents dont le tableau contient cette valeur, à n'importe quelle
position. Avec un tableau comme valeur, MongoDB exige un tableau identique.

```python
return list(mongo_collection.find({"topics": topic}))   # topics contient topic
```

| Filtre | Écoles renvoyées |
| --- | --- |
| `{"topics": "Python"}` | Holberton school, UCLA : le tableau contient `"Python"` |
| `{"topics": ["Python"]}` | Aucune : aucun tableau n'est exactement `["Python"]` |
| `{"topics": {"$in": ["Python", "C"]}}` | Celles qui contiennent l'une des valeurs |

`**dico` à l'appel déplie un dictionnaire en arguments nommés :
`insert_school(col, **{'name': "UCLA"})` équivaut à
`insert_school(col, name="UCLA")`.

**Quand s'en servir.** Pour des étiquettes, catégories ou sujets stockés en
liste dans chaque document.

**Questions**

- *Comment chercher dans un tableau ?* — Comme un champ simple : MongoDB
  teste l'appartenance.
- *Pourquoi pas `{"topics": [topic]}` ?* — Ce filtre exige un tableau
  identique à `[topic]`.
- *Et un document sans champ `topics` ?* — Il est ignoré, sans erreur.

## 14. Statistiques en Python — tâche 12

**En bref.** Un script compte des documents avec `count_documents` et
affiche un rapport au format imposé. Un filtre à deux champs combine les
conditions par un ET. `\t` produit une tabulation.

```python
nginx = client.logs.nginx                                  # base et collection fixées
print("{} logs".format(nginx.count_documents({})))         # total
for method in ["GET", "POST", "PUT", "PATCH", "DELETE"]:   # ordre imposé
    count = nginx.count_documents({"method": method})
    print("\tmethod {}: {}".format(method, count))         # \t = tabulation
status = nginx.count_documents({"method": "GET", "path": "/status"})   # ET
```

**Quand s'en servir.** Pour un tableau de bord ou un rapport tiré d'une
collection : trafic par méthode, erreurs, pages les plus vues.

**Questions**

- *Comment exprimer « GET et /status » ?* — Les deux champs dans le même
  filtre : `{"method": "GET", "path": "/status"}`.
- *Pourquoi une boucle ?* — Les 5 lignes ont la même forme et l'ordre est
  imposé par la liste.
- *Comment vérifier la tabulation ?* — `od -c` affiche `\t` là où un
  éditeur montre des espaces.

## Glossaire

| Terme | Définition |
| --- | --- |
| ACID | Atomicité, Cohérence, Isolation, Durabilité : garanties d'une transaction |
| BSON | *Binary JSON* : format binaire et typé dans lequel MongoDB stocke ses documents |
| Casse | Distinction entre majuscules et minuscules |
| Collection | Ensemble de documents, équivalent d'une table |
| Création paresseuse | Création différée au premier usage réel : la base apparaît à la première insertion |
| Curseur | Résultat de `find()`, lu au fur et à mesure et parcourable une seule fois |
| Document | Enregistrement MongoDB : objet de paires clé-valeur |
| Dump | Copie exportée d'une base, réimportée avec `mongorestore` |
| Entrée standard | Flux qu'un programme lit au clavier, ou depuis un fichier redirigé par `<` ou `\|` |
| Filtre | Document passé à `find` pour sélectionner des documents, équivalent du `WHERE` |
| JSON | *JavaScript Object Notation* : format texte `{ "clé": valeur }` |
| `**kwargs` | Arguments nommés d'un appel, reçus sous forme de dictionnaire |
| Méthode HTTP | Verbe d'une requête web : `GET` lit, `POST` envoie, `DELETE` supprime |
| Nginx | Serveur web qui consigne chaque requête dans un journal |
| NoSQL | *Not only SQL* : bases qui ne reposent pas sur des tables reliées |
| `ObjectId` | Identifiant unique de 12 octets généré par MongoDB pour `_id` |
| Obsolète | Encore accepté, mais remplacé et destiné à disparaître |
| Opérateur | Mot-clé MongoDB préfixé par `$`, comme `$set` |
| PyMongo | Pilote officiel qui permet à Python de communiquer avec MongoDB |
| Schéma | Liste des champs et de leurs types, imposée ou non par la base |
| Shell `mongo` | Interpréteur en ligne de commande de MongoDB, en JavaScript |
| Tableau | Liste de valeurs stockée dans un seul champ d'un document |
| Upsert | *Update or insert* : modifie, ou insère si rien ne correspond |
