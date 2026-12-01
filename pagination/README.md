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

## Tâches

| Fichier | Objet |
| --- | --- |
| `0-simple_helper_function.py` | Fonction `index_range` : indices de début et de fin d'une page |
