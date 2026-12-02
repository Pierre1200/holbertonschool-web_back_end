# NoSQL

Bases de données orientées documents avec MongoDB : interrogation et
modification des données depuis le shell `mongo`, puis depuis Python avec
PyMongo.

## Contraintes

Fichiers de commandes MongoDB :

- MongoDB 4.4 sur Ubuntu 20.04 LTS côté correction.
- Première ligne de chaque fichier : un commentaire `// …`.
- Chaque fichier se termine par un saut de ligne.

Scripts Python :

- Python 3.9 et PyMongo 4.8.0 sur Ubuntu 20.04 LTS côté correction.
- Première ligne de chaque fichier : `#!/usr/bin/env python3`.
- Style `pycodestyle` version 2.5.
- Module et fonctions documentés par une phrase complète.
- Aucun code exécuté à l'import (`if __name__ == "__main__":`).
- Chaque fichier se termine par un saut de ligne.

## Exécuter une tâche

Depuis la racine du dépôt, service `mongo` démarré (voir le
[`README.md` racine](../README.md)) :

```bash
docker compose exec -T mongo mongo < NoSQL/0-list_databases
```

Équivalent local de la commande du correcteur, `cat 0-list_databases | mongo`.

Scripts Python : depuis ce dossier, avec le fichier de test fourni par
l'énoncé et l'environnement Python du dépôt :

```bash
cd NoSQL && ../.venv/bin/python 8-main.py
```

Les fichiers `N-main.py` ne sont pas versionnés : ils viennent de l'énoncé.

## Tâches

| Fichier | Objet |
| --- | --- |
| `0-list_databases` | Liste de toutes les bases de données |
| `1-use_or_create_database` | Création ou sélection de la base `my_db` |
| `2-insert` | Insertion d'un document `name: "Holberton school"` dans `school` |
| `3-all` | Liste de tous les documents de `school` |
| `4-match` | Liste des documents de `school` dont `name` vaut `"Holberton school"` |
| `5-count` | Nombre de documents de `school` |
| `6-update` | Ajout de `address` à tous les documents `"Holberton school"` de `school` |
| `7-delete` | Suppression de tous les documents `"Holberton school"` de `school` |
| `8-all.py` | Fonction `list_all` : liste de tous les documents d'une collection |
| `9-insert_school.py` | Fonction `insert_school` : insertion d'un document à partir d'arguments nommés |
| `10-update_topics.py` | Fonction `update_topics` : remplacement des sujets d'une école |
| `11-schools_by_topic.py` | Fonction `schools_by_topic` : écoles qui enseignent un sujet donné |
| `12-log_stats.py` | Script : statistiques des journaux Nginx de `logs.nginx` |
