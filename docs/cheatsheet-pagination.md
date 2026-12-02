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

## 1. Pagination par page et taille de page — tâches 0 et 1

**En bref.** Paginer, c'est découper une longue liste en pages de taille fixe.
Les pages se comptent à partir de 1, les indices d'une liste à partir de 0 :
le calcul des bornes absorbe ce décalage.

```python
start = (page - 1) * page_size   # éléments des pages précédentes, à sauter
end = start + page_size          # début de la page suivante, exclu
return (start, end)              # à utiliser dans data[start:end]
```

| Page (taille 3) | Bornes | Éléments de `ABCDEFGHIJ` |
| --- | --- | --- |
| 1 | `(0, 3)` | A B C |
| 2 | `(3, 6)` | D E F |
| 4 | `(9, 12)` | J — la tranche s'arrête en fin de liste |

Appliqué aux données, dans la classe `Server` :

```python
assert isinstance(page, int) and page > 0   # entier ET strictement positif
start, end = index_range(page, page_size)   # déballe le tuple en deux variables
return self.dataset()[start:end]            # la méthode remplit le cache, puis on découpe
```

`self.dataset()` lit le CSV au premier appel et garde le résultat (cache) ;
l'attribut `self.__dataset` vaut `None` tant que la méthode n'a pas été appelée.

**Quand s'en servir.** Dès qu'une API renvoie une liste trop longue pour être
envoyée d'un bloc : résultats de recherche, catalogue, historique.

**Questions possibles.**

- *Pourquoi `page - 1` ?* — La page 1 ne doit rien sauter : elle commence à
  l'indice 0.
- *Que se passe-t-il si la page dépasse la fin des données ?* — Une tranche
  hors limites renvoie une liste vide, sans erreur.
- *Pourquoi un cache pour le jeu de données ?* — Le fichier n'est lu qu'une
  fois ; les pages suivantes sont découpées en mémoire.
- *Pourquoi la borne de fin est-elle exclue ?* — C'est la convention des
  tranches Python : `data[0:7]` contient 7 éléments, et la fin d'une page est
  exactement le début de la suivante, sans chevauchement.

## 2. Pagination hypermédia — tâche 2

**En bref.** La réponse accompagne les données d'informations de navigation :
pages voisines et nombre total de pages. Le client n'a rien à deviner, il suit
ce que la réponse lui indique (principe HATEOAS).

```python
data = self.get_page(page, page_size)                     # d'abord : valide les arguments
total_pages = math.ceil(len(self.dataset()) / page_size)  # arrondi supérieur
return {
    "page_size": len(data),                               # taille réelle, 0 hors limites
    "page": page,
    "data": data,
    "next_page": page + 1 if page < total_pages else None,
    "prev_page": page - 1 if page > 1 else None,
    "total_pages": total_pages,
}
```

**Quand s'en servir.** Quand un client doit parcourir les pages sans
connaître la taille des données : boutons « précédent » et « suivant »,
défilement infini.

**Questions possibles.**

- *Pourquoi `math.ceil` ?* — 19 418 lignes en pages de 3 font 6 472,67 pages :
  la dernière, incomplète, compte quand même.
- *Pourquoi `page_size` vaut-il 0 pour la page 3 000 ?* — C'est la taille de
  ce qui est renvoyé, pas celle demandée.
- *Pourquoi appeler `get_page` avant le calcul ?* — Ses `assert` refusent
  `page_size = 0` avant la division, qui lèverait `ZeroDivisionError`.

## 3. Pagination résistante aux suppressions — tâche 3

**En bref.** Paginer par numéro de page fait sauter un élément à chaque
suppression, car la liste se resserre. On pagine plutôt par position
d'origine, dans un dictionnaire `{position: ligne}` dont les clés ne bougent
pas : le client renvoie la position où reprendre (`next_index`).

```python
total = len(self.dataset())                 # positions d'origine, jamais modifiées
assert 0 <= index < total
position = index                            # curseur ; index reste la valeur reçue
while len(data) < page_size and position < total:   # 2e condition : pas de boucle infinie
    if position in indexed:                 # clé supprimée : in renvoie False, pas d'erreur
        data.append(indexed[position])
    position += 1                           # on avance dans tous les cas
# next_index = position : juste après la dernière position examinée
```

**Quand s'en servir.** Quand les données changent pendant que le client les
parcourt : fil d'actualité, messagerie, file de tâches. C'est le principe de
la pagination par curseur.

**Questions possibles.**

- *Pourquoi `len(self.dataset())` et pas `len(self.indexed_dataset())` ?* —
  Le dictionnaire rétrécit à chaque suppression, les positions non : la
  dernière ligne deviendrait inaccessible.
- *Que vaut `next_index` si des lignes ont été supprimées dans la page ?* —
  Plus que `index + page_size` : les trous sautés sont comptés.
- *Une ligne supprimée vaut-elle `None` ?* — Non, la clé disparaît : `dico[3]`
  lèverait `KeyError`, d'où le test `in`.

## Glossaire

| Terme | En une ligne |
| --- | --- |
| API | Interface par laquelle un programme demande des données à un autre. |
| `assert` | Lève `AssertionError` si la condition est fausse. |
| Cache | Résultat coûteux gardé en mémoire pour ne pas le recalculer. |
| CSV | *Comma-Separated Values* : tableau en texte, colonnes séparées par des virgules. |
| Dictionnaire | Paires clé → valeur entre accolades ; garde l'ordre d'insertion. |
| HATEOAS | *Hypermedia As The Engine Of Application State* : la réponse indique comment naviguer. |
| Boucle `while` | Répète un bloc tant qu'une condition est vraie. |
| Curseur | Position où reprendre la lecture, renvoyée au client à la place d'un numéro de page. |
| Indice | Position d'un élément dans une liste, à partir de 0. |
| Pagination | Découpage d'une liste en pages de taille fixe. |
| Tranche (*slice*) | `data[debut:fin]` : éléments de `debut` inclus à `fin` exclu. |
| Annotation de type | Déclaration du type attendu d'un paramètre ou du retour ; non vérifiée à l'exécution. |
| Tuple | Séquence immuable, notée entre parenthèses. |
| `pycodestyle` | Vérificateur de la convention de mise en forme PEP 8. |
| PEP 8 | Convention officielle de mise en forme du code Python. |
