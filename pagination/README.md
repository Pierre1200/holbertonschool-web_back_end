# Pagination

Découper un jeu de données en pages : paramètres simples `page` et
`page_size`, métadonnées hypermédia, puis pagination résistante aux
suppressions.

## Contraintes

- Python 3.9 sur Ubuntu 20.04 LTS côté correction.
- Première ligne de chaque fichier : `#!/usr/bin/env python3`.
- Style `pycodestyle` version 2.5.
- Module, classes et fonctions documentés par une phrase complète.
- Toutes les fonctions et coroutines annotées en types.
- Chaque fichier se termine par un saut de ligne.

## Exécuter une tâche

Depuis ce dossier, avec le fichier de test fourni par l'énoncé :

```bash
cd pagination && ./0-main.py
```

Les fichiers `N-main.py` ne sont pas versionnés : ils viennent de l'énoncé.
Les tâches 1 à 3 lisent `Popular_Baby_Names.csv`, à télécharger depuis
l'énoncé et à placer dans ce dossier ; il n'est pas versionné non plus.

## Tâches

| Fichier | Objet |
| --- | --- |
| `0-simple_helper_function.py` | Fonction `index_range` : indices de début et de fin d'une page |
| `1-simple_pagination.py` | Méthode `Server.get_page` : lignes d'une page du jeu de données |
| `2-hypermedia_pagination.py` | Méthode `Server.get_hyper` : page et métadonnées de navigation |
| `3-hypermedia_del_pagination.py` | Méthode `Server.get_hyper_index` : pagination par position, résistante aux suppressions |
