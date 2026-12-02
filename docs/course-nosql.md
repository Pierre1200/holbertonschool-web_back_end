# NoSQL — cours

Ce cours reprend les notions du projet NoSQL dans l'ordre où il faut les
comprendre, avec les exemples des tâches. La fiche `docs/cheatsheet-nosql.md`
en est le résumé à garder sous la main.

## Avant de commencer

**Objectifs du projet.** À la fin, tu dois savoir expliquer sans aide :

- ce que veut dire NoSQL, et ce qui le distingue de SQL ;
- ce qu'est ACID ;
- ce qu'est une base orientée documents, et quelles sont les familles de
  NoSQL ;
- les avantages d'une base NoSQL ;
- comment lire, insérer, modifier et supprimer des données dans MongoDB,
  depuis son shell puis depuis Python.

**Comment lire ce cours.** Les rappels d'abord, si une notion de base te
manque. Chaque chapitre se termine par les erreurs fréquentes observées
pendant le projet. L'auto-évaluation, à la fin, sert à vérifier que tout
est acquis.

## Rappels — les bases à avoir

### Base de données et SQL

Une **base de données relationnelle** (MySQL, PostgreSQL) range ses données
dans des **tables**. Une table a des **colonnes** fixées à l'avance (le
**schéma**) et contient des **lignes**. Chaque ligne est identifiée par une
**clé primaire**, souvent un entier `id`. Les tables se relient entre elles
par des clés étrangères, et une **jointure** (`JOIN`) les réassemble au
moment de la lecture.

Les quatre opérations de base s'appellent **CRUD** :

| Opération | Anglais | SQL |
| --- | --- | --- |
| Créer | *Create* | `INSERT INTO school (name) VALUES ('Holberton school');` |
| Lire | *Read* | `SELECT * FROM school WHERE name = 'Holberton school';` |
| Modifier | *Update* | `UPDATE school SET address = '972 Mission street' WHERE …;` |
| Supprimer | *Delete* | `DELETE FROM school WHERE name = 'Holberton school';` |

Tout le projet revient à refaire ces quatre opérations dans MongoDB.

### JSON

**JSON** (*JavaScript Object Notation*) est un format texte qui décrit des
données avec deux structures :

- l'**objet**, entre accolades : des paires `"clé": valeur` séparées par
  des virgules ;
- le **tableau**, entre crochets : une liste de valeurs dans un ordre donné.

Une valeur peut être un texte, un nombre, `true`, `false`, `null`, un objet
ou un tableau. Les deux structures s'imbriquent sans limite :

```json
{
    "name": "Holberton school",
    "address": { "city": "San Francisco", "street": "972 Mission street" },
    "topics": ["C", "Python"]
}
```

Un document MongoDB a exactement cette forme.

### Python

- **Dictionnaire** : `{"name": "UCSF"}`, paires clé → valeur. C'est la
  traduction directe d'un objet JSON, et donc d'un document MongoDB.
- **Liste** : `["C", "Python"]`, la traduction d'un tableau JSON.
- **Fonction** : `def nom(parametres):` suivi d'un bloc indenté. `return`
  renvoie une valeur ; sans `return`, la fonction renvoie `None`.
- **Arguments nommés** : à l'appel, `f(name="UCSF")` nomme l'argument.
  Dans la définition, `def f(**kwargs):` les reçoit tous dans un
  dictionnaire `kwargs`. À l'inverse, `f(**dico)` déplie un dictionnaire
  en arguments nommés.
- **`__name__`** : variable qui vaut `"__main__"` quand le fichier est lancé
  directement, et le nom du module quand il est importé. Le bloc
  `if __name__ == "__main__":` ne s'exécute donc qu'au lancement.
- **Environnement virtuel** (`.venv/`) : un Python isolé avec ses propres
  bibliothèques. Ici, il contient `pycodestyle` et `pymongo`, en Python
  3.9 comme le correcteur.

### Terminal

- L'**entrée standard** est ce qu'un programme lit : le clavier par défaut.
- `programme < fichier` remplace le clavier par le contenu du fichier.
- `commande1 | commande2` (le *pipe*) branche la sortie de la première
  commande sur l'entrée de la seconde. `cat 3-all | mongo my_db` et
  `mongo my_db < 3-all` ont donc le même effet.

### Docker

- Une **image** est un modèle figé de système avec un logiciel installé,
  par exemple `mongo:4.4`.
- Un **conteneur** est une image en train de tourner, isolée du Mac.
- **Docker Compose** décrit les conteneurs du projet dans `compose.yaml` et
  les démarre ensemble.
- `docker compose exec mongo <commande>` lance une commande dans le
  conteneur `mongo` ; avec `-T`, sans terminal interactif, ce qui permet de
  lui passer un fichier par `<`.

## Chapitre 1 — NoSQL

### Définition

**NoSQL** signifie *Not only SQL*, « pas seulement du SQL ». Le terme
regroupe toutes les bases qui ne reposent pas sur des tables reliées et sur
le langage SQL. Ce n'est pas une technologie unique mais une famille.

### Pourquoi c'est né

Les bases relationnelles ont été conçues pour un serveur unique et des
données bien structurées. Avec le web, deux besoins sont apparus :

- des **volumes** énormes, qu'il faut répartir sur des dizaines de machines.
  On parle de montée en charge **horizontale** (ajouter des machines),
  là où SQL monte surtout en charge **verticalement** (une machine plus
  puissante) ;
- des données de **forme variable** : un profil, un article, un journal
  d'événements n'ont pas tous les mêmes champs, et un schéma fixe devient
  une contrainte.

### Les quatre familles

| Famille | Principe | Exemple | Usage typique |
| --- | --- | --- | --- |
| Clé-valeur | Un dictionnaire géant : une clé donne une valeur | Redis | Cache, sessions |
| Documents | Des objets JSON qu'on peut interroger champ par champ | MongoDB | Applications web, catalogues |
| Colonnes larges | Des lignes aux colonnes variables, réparties sur beaucoup de machines | Cassandra | Gros volumes en écriture |
| Graphes | Des nœuds reliés par des arêtes | Neo4j | Réseaux sociaux, recommandations |

### Avantages et limites

Avantages :

- **schéma souple** : on ajoute un champ à un document sans toucher aux
  autres (tâche 6 : `address` n'existe que sur certains documents) ;
- **lecture en un bloc** : un objet et ses données liées tiennent dans un
  seul document, sans jointure ;
- **répartition** sur plusieurs serveurs prévue dès la conception.

Limites :

- la **cohérence entre documents** repose en partie sur le programme : rien
  n'empêche deux documents identiques (tâche 2 relancée) ;
- les données très reliées entre elles (commandes, clients, produits,
  factures) restent plus naturelles en SQL.

### ACID

ACID désigne quatre garanties qu'une base relationnelle offre sur une
**transaction**, un groupe d'opérations traité comme un tout :

- **Atomicité** : tout passe, ou rien ne passe. Un virement débite et
  crédite, ou ne fait ni l'un ni l'autre.
- **Cohérence** : la base passe d'un état valide à un autre état valide ;
  les contraintes sont toujours respectées.
- **Isolation** : deux transactions simultanées ne voient pas les états
  intermédiaires l'une de l'autre.
- **Durabilité** : une transaction validée survit à une panne.

Beaucoup de bases NoSQL assouplissent ces garanties pour gagner en vitesse
et en répartition. Dans MongoDB, une opération sur **un seul document** est
toujours atomique ; c'est une raison de plus pour regrouper les données
liées dans le même document.

### SQL ou NoSQL : comment choisir

- Données très reliées, règles strictes, transactions sur plusieurs
  tables : **SQL**.
- Données de forme variable, lues comme un tout, gros volumes à répartir :
  **NoSQL**, et souvent une base orientée documents.
- Les deux coexistent souvent dans un même système : par exemple MySQL pour
  les commandes et MongoDB pour les journaux.

## Chapitre 2 — Le modèle document de MongoDB

### Base, collection, document, champ

| MySQL | MongoDB |
| --- | --- |
| Base | Base |
| Table | Collection |
| Ligne | Document |
| Colonne | Champ |
| Clé primaire | `_id` |

Un **serveur** MongoDB contient des **bases** ; une base contient des
**collections** ; une collection contient des **documents** ; un document
contient des **champs**.

### `_id` et `ObjectId`

Chaque document a un champ `_id`, sa clé primaire, unique dans la
collection. Si on ne le fournit pas, MongoDB génère un **`ObjectId`** :
un identifiant de 12 octets, affiché comme 24 caractères hexadécimaux
(`6b10192d4600217a99fa8688`). Il contient sa date de création :
`ObjectId(…).getTimestamp()` dans le shell, `.generation_time` en Python.

### BSON

MongoDB ne stocke pas du texte JSON mais du **BSON** (*Binary JSON*) : une
version binaire et typée. Elle ajoute des types absents de JSON, comme
`ObjectId` ou les dates, et se lit plus vite. Un dump MongoDB contient des
fichiers `.bson`.

### Schéma libre

Deux documents d'une même collection peuvent avoir des champs différents :
`{ name: "A", n: 1 }` et `{ name: "B" }` cohabitent sans erreur. Un filtre
sur un champ absent ignore simplement le document.

### Création paresseuse

Il n'existe pas de `CREATE DATABASE` ni de `CREATE TABLE`. `use my_db` et
`db.school` désignent une base et une collection qui n'existent pas
encore ; elles apparaissent sur le disque à la première insertion. Jusque-là,
`show dbs` ne les montre pas.

### Tableaux et documents imbriqués

Un champ peut contenir un tableau (`topics: ["C", "Python"]`, tâches 10 et
11) ou un autre document (`address: { city: … }`). Pour filtrer sur un
champ imbriqué, on relie les noms par un point, entre guillemets :
`{ "address.city": "San Francisco" }`.

## Chapitre 3 — Le shell `mongo`

### Lancer le shell

Le **shell** `mongo` est l'interpréteur en ligne de commande de MongoDB 4.4.
Il comprend le JavaScript : `db` y est une variable, `db.school` une
propriété, `find()` une méthode. Depuis MongoDB 6, il est remplacé par
`mongosh`, d'où le choix de la version 4.4 pour ce projet.

```bash
docker compose exec mongo mongo            # shell interactif, base test
docker compose exec mongo mongo my_db      # shell interactif, base my_db
```

### Naviguer

```
show dbs                  // bases et taille sur le disque (tâche 0)
use my_db                 // change la base courante (tâche 1)
db                        // affiche le nom de la base courante
show collections          // collections de la base courante
```

`show` et `use` sont des commandes du shell, pas du JavaScript : elles
n'existent pas en Python.

### Exécuter un fichier de commandes

Le correcteur lance `cat <fichier> | mongo <base>`. Le shell lit chaque ligne
comme si elle était tapée, affiche le résultat de chaque instruction, puis
`bye` en atteignant la fin. Règles du projet : la première ligne est un
commentaire `//`, le fichier se termine par un saut de ligne, une
instruction par ligne.

### Erreurs fréquentes

- Ajouter `use my_db` alors que la base est passée en argument : inutile,
  et la sortie ne correspond plus à l'énoncé.
- Oublier le saut de ligne final : le fichier fonctionne, mais l'énoncé
  l'exige (tâche 0).

## Chapitre 4 — CRUD dans le shell

### Créer

```
db.school.insert({ name: "Holberton school" })
// WriteResult({ "nInserted" : 1 })
```

La collection est créée si besoin, et `_id` est ajouté. Relancer la même
commande insère un second document identique : rien n'impose l'unicité de
`name`.

### Lire et filtrer

```
db.school.find()                                // tous les documents
db.school.find({ name: "Holberton school" })    // égalité exacte sur name
```

Le **filtre** est un document qui décrit ce que les résultats doivent
contenir. L'égalité tient compte de la **casse** (`"Holberton School"` ne
correspond pas). Les champs que le filtre ne cite pas ne comptent pas.
Plusieurs champs dans le même filtre se combinent par un ET. Le filtre vide
`{}` correspond à tous les documents.

### Compter

```
db.school.count()                               // tous
db.school.count({ name: "Holberton school" })   // avec un filtre
```

`countDocuments({})` donne le même nombre ; c'est l'écriture recommandée
dans les versions récentes, où `count()` est **obsolète**.

### Modifier

```
db.school.update(
    { name: "Holberton school" },
    { $set: { address: "972 Mission street" } },
    { multi: true }
)
// WriteResult({ "nMatched" : 1, "nUpserted" : 0, "nModified" : 1 })
```

- Le premier argument est le filtre.
- Le deuxième décrit la modification. `$set` est un **opérateur** : il donne
  une valeur à un champ, en le créant s'il manque, sans toucher aux autres.
- Le troisième contient les options : `multi: true` modifie tous les
  documents trouvés, pas seulement le premier.
- `nMatched` compte les documents trouvés, `nModified` ceux réellement
  changés, `nUpserted` ceux créés faute de correspondance (option `upsert`).

### Supprimer

```
db.school.deleteMany({ name: "Holberton school" })
// { "acknowledged" : true, "deletedCount" : 1 }
```

La suppression est définitive. `deleteOne` s'arrête au premier document
trouvé.

### Méthodes anciennes et récentes

| Famille | Méthodes | Sortie |
| --- | --- | --- |
| Ancienne | `insert`, `update`, `remove`, `count` | `WriteResult({ … })` ou un nombre |
| Récente | `insertOne`, `insertMany`, `updateOne`, `updateMany`, `deleteOne`, `deleteMany`, `countDocuments` | `{ "acknowledged" : true, … }` ou un nombre |

Les deux familles font le même travail ; seule la forme de la sortie
change. Dans le projet, c'est la sortie de l'exemple qui indique laquelle
employer.

### Erreurs fréquentes

- **`update` sans `$set`** : le document est remplacé par `{ _id, address }`
  et `name` disparaît, sans aucun message d'erreur.
- **`update` sans `multi: true`** : seul le premier document est modifié.
- **`deleteMany({})`** : `{}` correspond à tout, la collection est vidée.
  Bonne pratique : tester le filtre avec `find` avant de supprimer.
- **Syntaxe SQL dans un filtre** : `{ name = "…" }` provoque une
  `SyntaxError` ; un filtre utilise `:`.
- **Méthode sans parenthèses** : `db.school.count` affiche le code de la
  fonction au lieu de l'appeler.

## Chapitre 5 — MongoDB depuis Python

### PyMongo et la connexion

**PyMongo** est le pilote officiel : la bibliothèque qui permet à Python de
dialoguer avec MongoDB. Le projet impose la version 4.8.0.

```python
from pymongo import MongoClient

client = MongoClient('mongodb://127.0.0.1:27017')   # connexion au serveur
school = client.my_db.school                         # base my_db, collection school
```

`mongodb://127.0.0.1:27017` est la **chaîne de connexion** : le protocole,
l'adresse de la machine et le port du serveur. Comme dans le shell, ni la
base ni la collection n'ont besoin d'exister.

Les méthodes suivent la convention Python `snake_case` : `insert_one`,
`update_many`, `count_documents`. Les anciennes méthodes `insert`,
`update` et `count` n'existent plus dans PyMongo 4.

### Lire : le curseur

```python
def list_all(mongo_collection):
    return list(mongo_collection.find())
```

`find()` renvoie un **curseur** : un objet qui va chercher les documents au
fur et à mesure qu'on le parcourt. `list()` le parcourt jusqu'au bout et
renvoie une liste de **dictionnaires**, vide si la collection l'est.

### Insérer avec `**kwargs`

```python
def insert_school(mongo_collection, **kwargs):
    return mongo_collection.insert_one(kwargs).inserted_id
```

L'appel `insert_school(col, name="UCSF", address="505 Parnassus Ave")`
donne `kwargs = {'name': 'UCSF', 'address': '505 Parnassus Ave'}` : le
document est déjà prêt. `insert_one` renvoie un `InsertOneResult` ; son
attribut `inserted_id` contient l'`ObjectId` créé.

### Modifier

```python
def update_topics(mongo_collection, name, topics):
    mongo_collection.update_many({"name": name}, {"$set": {"topics": topics}})
```

En Python, les clés d'un dictionnaire sont des chaînes : `"$set"` s'écrit
entre guillemets. `$set` remplace la valeur entière, tableau compris ;
`$push` ajouterait un élément à la fin du tableau.

### Chercher dans un tableau

```python
def schools_by_topic(mongo_collection, topic):
    return list(mongo_collection.find({"topics": topic}))
```

Filtrer un champ-tableau avec une seule valeur garde les documents dont le
tableau **contient** cette valeur. Avec un tableau comme valeur
(`{"topics": ["Python"]}`), MongoDB exige au contraire un tableau
identique.

### Un script de statistiques

```python
if __name__ == "__main__":
    nginx = MongoClient('mongodb://127.0.0.1:27017').logs.nginx
    print("{} logs".format(nginx.count_documents({})))
    print("Methods:")
    for method in ["GET", "POST", "PUT", "PATCH", "DELETE"]:
        count = nginx.count_documents({"method": method})
        print("\tmethod {}: {}".format(method, count))
    status = nginx.count_documents({"method": "GET", "path": "/status"})
    print("{} status check".format(status))
```

`count_documents` compte côté serveur, sans transférer les documents. Le
filtre `{"method": "GET", "path": "/status"}` combine deux conditions par un
ET. `\t` produit une tabulation. Les données viennent d'un **dump**, copie
exportée d'une base, réimportée avec `mongorestore`.

### Erreurs fréquentes

- **Renvoyer le curseur sans `list()`** : le `for` fonctionne, mais
  `len()` échoue, un curseur vide reste « vrai » et ne se parcourt qu'une
  fois.
- **Renvoyer l'objet résultat** au lieu de `.inserted_id` : on affiche
  `InsertOneResult(ObjectId('…'), acknowledged=True)`.
- **`$set` sans guillemets** : `SyntaxError` en Python.
- **Oublier `$set`** : PyMongo refuse avec `ValueError: update only works
  with $ operators` ; pour remplacer un document entier, `replace_one`.
- **Lancer `./8-main.py` avec le Python du système** : PyMongo n'y est pas
  installé ; utiliser `../.venv/bin/python 8-main.py`.
- **Relancer un fichier `main` qui insère** : chaque lancement ajoute des
  doublons.

## Récapitulatif

| Opération | SQL | Shell `mongo` | PyMongo |
| --- | --- | --- | --- |
| Lister les bases | `SHOW DATABASES` | `show dbs` | `client.list_database_names()` |
| Choisir une base | `USE my_db` | `use my_db` | `client.my_db` |
| Créer | `INSERT INTO` | `insert`, `insertOne` | `insert_one`, `insert_many` |
| Lire | `SELECT … WHERE` | `find(filtre)` | `list(find(filtre))` |
| Compter | `COUNT(*)` | `count()`, `countDocuments({})` | `count_documents({})` |
| Modifier | `UPDATE … SET` | `update(…, { $set }, { multi: true })` | `update_many(…, {"$set": …})` |
| Supprimer | `DELETE … WHERE` | `deleteMany(filtre)` | `delete_many(filtre)` |

## Auto-évaluation

### Questions

- Q1. Que signifie NoSQL, et pourquoi « not only » ?
- Q2. Cite les quatre familles de NoSQL avec un exemple chacune.
- Q3. Que garantissent les quatre lettres de ACID ?
- Q4. Quel est l'équivalent MongoDB d'une table, d'une ligne, d'une colonne ?
- Q5. Pourquoi une base absente de `show dbs` peut-elle être utilisée ?
- Q6. Que contient un `ObjectId`, et qui le génère ?
- Q7. Quelle est la différence entre `find()` et `find({})` ?
- Q8. Que se passe-t-il si on oublie `$set` dans le shell ? Et en PyMongo ?
- Q9. Pourquoi une fonction PyMongo renvoie-t-elle `list(col.find())` et
  pas `col.find()` ?
- Q10. Que reçoit `kwargs` lors de l'appel `f(name="UCSF")` ?
- Q11. Quels documents renvoie `{"topics": "C"}` ? Et `{"topics": ["C"]}` ?
- Q12. Comment exprimer « méthode GET et chemin /status » dans un filtre ?

### Réponses

- R1. Des bases sans tables reliées ni SQL ; « not only » car elles
  complètent SQL au lieu de le remplacer.
- R2. Clé-valeur (Redis), documents (MongoDB), colonnes larges (Cassandra),
  graphes (Neo4j).
- R3. Atomicité, Cohérence, Isolation, Durabilité (voir le chapitre 1).
- R4. Collection, document, champ.
- R5. La base n'est écrite sur le disque qu'à la première insertion
  (création paresseuse).
- R6. 12 octets dont sa date de création ; MongoDB le génère si `_id` est
  absent.
- R7. Aucune : le filtre vide correspond à tous les documents.
- R8. Dans le shell, le document est remplacé ; PyMongo refuse avec une
  `ValueError`.
- R9. Un curseur n'a pas de `len()`, reste « vrai » même vide et ne se
  parcourt qu'une fois ; la consigne demande une liste.
- R10. Le dictionnaire `{'name': 'UCSF'}`.
- R11. Les documents dont le tableau contient `"C"` ; ceux dont le tableau
  vaut exactement `["C"]`.
- R12. Les deux champs dans le même filtre :
  `{"method": "GET", "path": "/status"}`.
