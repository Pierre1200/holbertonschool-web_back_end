# Pagination — fiche

Une section par notion du projet : ce que c'est, la syntaxe tirée des
tâches, quand s'en servir, et les questions qu'on peut te poser.

## Utiliser Python dans ce projet

| But | Commande |
| --- | --- |
| Lancer un fichier de test de l'énoncé | `cd pagination && ./0-main.py` |
| Contrôler le style d'un fichier | `.venv/bin/python -m pycodestyle pagination/0-simple_helper_function.py` |
| Contrôler le style de tout le projet | `.venv/bin/python -m pycodestyle pagination/` |
| Lire la documentation d'un module | `python3 -c 'print(__import__("0-simple_helper_function").__doc__)'` |
| Lire la documentation d'une fonction | `python3 -c 'print(__import__("0-simple_helper_function").index_range.__doc__)'` |
| Régénérer cette fiche en PDF | `./scripts/build-cheatsheet-pdf.py docs/cheatsheet-pagination.md` |

Les trois dernières commandes de lecture se lancent depuis le dossier
`pagination/` : `__import__` cherche le module dans le dossier courant.

## Glossaire

| Terme | En une ligne |
| --- | --- |
| Annotation de type | Déclaration du type attendu d'un paramètre ou du retour ; non vérifiée à l'exécution. |
| Tuple | Séquence immuable, notée entre parenthèses. |
| `pycodestyle` | Vérificateur de la convention de mise en forme PEP 8. |
| PEP 8 | Convention officielle de mise en forme du code Python. |
