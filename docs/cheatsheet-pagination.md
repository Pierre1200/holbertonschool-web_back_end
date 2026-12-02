# Pagination — fiche

Une section par notion du projet : ce que c'est, la syntaxe tirée des
tâches, quand s'en servir, et les questions qu'on peut te poser.

## Utiliser Python dans ce projet

| But | Où | Commande |
| --- | --- | --- |
| Lancer le test d'une tâche | `pagination/` | `./0-main.py` |
| Contrôler le style d'une tâche | racine | `.venv/bin/python -m pycodestyle pagination/0-simple_helper_function.py` |
| Contrôler le style de toutes les tâches | racine | `.venv/bin/python -m pycodestyle pagination/ --exclude='*-main.py,.venv'` |
| Lire la documentation d'un module | `pagination/` | `python3 -c 'print(__import__("1-simple_pagination").__doc__)'` |
| Lire la documentation d'une méthode | `pagination/` | `python3 -c 'print(__import__("1-simple_pagination").Server.get_page.__doc__)'` |
| Régénérer cette fiche en PDF | racine | `./scripts/build-cheatsheet-pdf.py docs/cheatsheet-pagination.md` |

Les tâches 1 à 3 lisent `pagination/Popular_Baby_Names.csv` (19 419 lignes,
en-tête compris), téléchargé depuis l'énoncé et non versionné.

## Vue d'ensemble

| Tâche | Le client envoie | Le serveur renvoie | Limite |
| --- | --- | --- | --- |
| 0 et 1 | `page`, `page_size` | les lignes de la page | une suppression décale les pages |
| 2 | `page`, `page_size` | les lignes + pages voisines et total | même limite |
| 3 | `index`, `page_size` | les lignes + `next_index` | aucune : les positions ne bougent pas |

## 1. Pagination par page et taille de page — tâches 0 et 1

**En bref.** Paginer, c'est découper une longue liste en pages de taille
fixe. Les pages se comptent à partir de 1, les indices d'une liste à partir
de 0 : le calcul des bornes absorbe ce décalage.

```python
start = (page - 1) * page_size   # éléments des pages précédentes, à sauter
end = start + page_size          # début de la page suivante, exclu
return (start, end)              # bornes de la tranche data[start:end]
```

| Page (taille 3) | Bornes | Éléments de `ABCDEFGHIJ` |
| --- | --- | --- |
| 1 | `(0, 3)` | A B C |
| 2 | `(3, 6)` | D E F |
| 4 | `(9, 12)` | J — la tranche s'arrête en fin de liste |
| 5 | `(12, 15)` | aucun — liste vide, sans erreur |

Appliqué aux données, dans la classe `Server` :

```python
assert isinstance(page, int) and page > 0   # entier ET strictement positif
start, end = index_range(page, page_size)   # déballe le tuple
return self.dataset()[start:end]            # remplit le cache, puis découpe
```

`self.dataset()` lit le CSV au premier appel et garde le résultat en mémoire.
L'attribut `self.__dataset` vaut `None` tant que la méthode n'a pas tourné.

**Quand s'en servir.** Dès qu'une API renvoie une liste trop longue pour être
envoyée d'un bloc : résultats de recherche, catalogue, historique.

**Questions**

- *Pourquoi `page - 1` ?* — La page 1 ne doit rien sauter : elle commence à
  l'indice 0.
- *Et si la page dépasse la fin des données ?* — Une tranche hors limites
  renvoie une liste vide, sans erreur : aucun test à écrire.
- *Pourquoi un cache ?* — Le fichier n'est lu qu'une fois ; les pages
  suivantes sont découpées en mémoire.

## 2. Pagination hypermédia — tâche 2

**En bref.** La réponse accompagne les données d'informations de
navigation : pages voisines et nombre total de pages. Le client n'a rien à
deviner, il suit ce que la réponse lui indique (principe HATEOAS).

```python
data = self.get_page(page, page_size)      # d'abord : valide les arguments
total_pages = math.ceil(len(self.dataset()) / page_size)   # arrondi supérieur
return {                                   # clés dans l'ordre de l'énoncé
    "page_size": len(data),                # taille réelle : 0 hors limites
    "page": page,
    "data": data,
    "next_page": page + 1 if page < total_pages else None,
    "prev_page": page - 1 if page > 1 else None,
    "total_pages": total_pages,
}
```

`valeur_si_vrai if condition else valeur_si_faux` choisit une valeur en une
ligne. Un dictionnaire garde l'ordre d'insertion de ses clés : c'est l'ordre
affiché par `print`.

**Quand s'en servir.** Quand un client doit parcourir les pages sans
connaître la taille des données : boutons « précédent » et « suivant »,
défilement infini.

**Questions**

- *Pourquoi `math.ceil` ?* — 19 418 lignes en pages de 3 font 6 472,67
  pages : la dernière, incomplète, compte quand même (6 473).
- *Pourquoi `page_size` vaut-il 0 pour la page 3 000 ?* — C'est la taille de
  ce qui est renvoyé, pas celle demandée.
- *Pourquoi appeler `get_page` avant le calcul ?* — Ses `assert` refusent
  `page_size = 0` avant la division, qui lèverait `ZeroDivisionError`.

## 3. Pagination résistante aux suppressions — tâche 3

**En bref.** Paginer par numéro de page fait sauter un élément à chaque
suppression, car la liste se resserre. On pagine par position d'origine,
dans un dictionnaire `{position: ligne}` dont les clés ne bougent pas ; le
client renvoie la position où reprendre (`next_index`).

```python
total = len(self.dataset())          # positions d'origine, jamais modifiées
assert 0 <= index < total
position = index                     # curseur ; index reste la valeur reçue
while len(data) < page_size and position < total:   # pas de boucle infinie
    if position in indexed:          # clé supprimée : False, pas d'erreur
        data.append(indexed[position])
    position += 1                    # on avance dans tous les cas
# next_index = position : juste après la dernière position examinée
```

| Demande (taille 2) | Positions examinées | `next_index` |
| --- | --- | --- |
| `index=3` | 3, 4 | 5 |
| `index=3`, clé 3 supprimée | 3 sautée, 4, 5 | 6 |
| `index=5`, clé 3 supprimée | 5, 6 — page inchangée | 7 |

**Quand s'en servir.** Quand les données changent pendant que le client les
parcourt : fil d'actualité, messagerie, file de tâches. C'est le principe de
la pagination par curseur.

**Questions**

- *Pourquoi `len(self.dataset())` et pas `len(self.indexed_dataset())` ?* —
  Le dictionnaire rétrécit à chaque suppression, les positions non : la
  dernière ligne deviendrait inaccessible.
- *Une ligne supprimée vaut-elle `None` ?* — Non, la clé disparaît :
  `indexed[3]` lèverait `KeyError`, d'où le test `in`.
- *Pourquoi `next_index` peut-il dépasser `index + page_size` ?* — Les
  positions supprimées sautées sont comptées dans le parcours.

## Glossaire

| Terme | Définition |
| --- | --- |
| Annotation de type | Type attendu d'un paramètre ou du retour, non vérifié à l'exécution |
| API | Interface par laquelle un programme demande des données à un autre |
| `assert` | Lève `AssertionError` si la condition est fausse |
| Boucle `while` | Répète un bloc tant qu'une condition est vraie |
| Cache | Résultat coûteux gardé en mémoire pour ne pas le recalculer |
| CSV | *Comma-Separated Values* : tableau en texte, colonnes séparées par des virgules |
| Curseur | Position où reprendre la lecture, à la place d'un numéro de page |
| Dictionnaire | Paires clé → valeur entre accolades, dans l'ordre d'insertion |
| Expression conditionnelle | `a if condition else b` : une valeur parmi deux, en une ligne |
| HATEOAS | *Hypermedia As The Engine Of Application State* : la réponse indique comment naviguer |
| Indice | Position d'un élément dans une liste, à partir de 0 |
| Pagination | Découpage d'une liste en pages de taille fixe |
| PEP 8 | Convention officielle de mise en forme du code Python |
| `pycodestyle` | Vérificateur de la convention PEP 8 |
| Tranche (*slice*) | `data[debut:fin]` : de `debut` inclus à `fin` exclu |
| Tuple | Séquence immuable, notée entre parenthèses |
