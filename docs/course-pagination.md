# Pagination — cours

Ce cours reprend les notions du projet Pagination dans l'ordre où il faut
les comprendre, avec les exemples des tâches. La fiche
`docs/cheatsheet-pagination.md` en est le résumé à garder sous la main.

## Avant de commencer

**Objectifs du projet.** À la fin, tu dois savoir expliquer sans aide :

- pourquoi on découpe une liste de résultats en pages ;
- comment paginer avec deux paramètres simples, `page` et `page_size` ;
- comment accompagner une page des informations qui permettent de naviguer
  (pagination hypermédia) ;
- comment paginer sans sauter de ligne quand des données sont supprimées
  entre deux requêtes.

**Comment lire ce cours.** Les rappels d'abord : le projet repose sur des
bases de Python qu'il faut maîtriser. Chaque chapitre se termine par les
erreurs fréquentes. Tous les résultats cités ont été obtenus en exécutant
le code du projet en Python 3.9, sur le fichier `Popular_Baby_Names.csv`
(19 418 lignes de données). L'auto-évaluation, à la fin, sert à vérifier
que tout est acquis.

## Rappels — les bases à avoir

### Listes, indices et tranches

Une **liste** est une suite ordonnée de valeurs. Ses **indices** commencent
à 0 : dans `data = list("ABCDEFGHIJ")`, `data[0]` vaut `'A'` et `data[-1]`
vaut `'J'`, le dernier élément.

Une **tranche** (*slice*) `data[debut:fin]` renvoie les éléments de `debut`
inclus à `fin` exclu. Elle ne lève jamais d'erreur quand elle dépasse la
fin de la liste :

| Tranche | Résultat |
| --- | --- |
| `data[0:3]` | `['A', 'B', 'C']` |
| `data[9:12]` | `['J']` : la tranche s'arrête en fin de liste |
| `data[12:15]` | `[]` : liste vide, sans erreur |

### Tuple et dictionnaire

- Un **tuple** `(0, 10)` est une séquence qu'on ne peut pas modifier. Il
  sert à renvoyer plusieurs valeurs : `start, end = index_range(1, 10)`
  les **déballe** dans deux variables.
- Un **dictionnaire** `{"page": 1, "data": [...]}` associe des clés à des
  valeurs. Il garde l'ordre d'insertion de ses clés. `cle in dico` teste la
  présence d'une clé ; `dico[cle]` lève `KeyError` si elle est absente.

### Classes

- Une **classe** décrit un type d'objet : ses données (attributs) et ses
  fonctions (méthodes). `Server()` crée un objet de la classe `Server`.
- `__init__` s'exécute à la création de l'objet ; `self` désigne l'objet
  lui-même dans les méthodes.
- Un attribut nommé `__dataset` est **privé** : Python le renomme
  `_Server__dataset`, si bien que `objet.__dataset` lève `AttributeError`
  depuis l'extérieur. Les fichiers de test de l'énoncé y accèdent par son
  nom complet.

### Annotations de type et `assert`

- Une **annotation de type** indique le type attendu :
  `def index_range(page: int, page_size: int) -> Tuple[int, int]:`. Python
  ne la vérifie pas à l'exécution ; elle documente le code et sert aux
  outils d'analyse.
- `assert condition` lève `AssertionError` si la condition est fausse. Il
  sert ici à refuser les arguments invalides avant tout calcul.

### CSV et arrondis

- Un fichier **CSV** (*Comma-Separated Values*) est un tableau en texte,
  une ligne par enregistrement, des virgules entre les colonnes. Le module
  `csv` le lit ligne par ligne ; la première ligne contient les en-têtes.
- `19418 / 3` vaut `6472.67`, `19418 // 3` vaut `6472` (division entière),
  `math.ceil(19418 / 3)` vaut `6473` (arrondi supérieur).

## Chapitre 1 — Pourquoi paginer

Une API qui renverrait les 19 418 prénoms d'un coup enverrait des données
que personne n'affiche, ralentirait le serveur et le client, et
grossirait avec les données. **Paginer**, c'est découper la liste en pages
de taille fixe et n'envoyer que la page demandée.

Le client indique ce qu'il veut avec des paramètres, par exemple
`/names?page=2&page_size=10`. Le projet présente trois façons de faire :

| Méthode | Le client envoie | Limite |
| --- | --- | --- |
| Par page (tâches 0 et 1) | `page`, `page_size` | Le client doit deviner combien de pages existent |
| Hypermédia (tâche 2) | `page`, `page_size` | Une suppression décale les pages |
| Par position (tâche 3) | `index`, `page_size` | Aucune pour les suppressions |

## Chapitre 2 — Pagination par page et taille de page

### Calculer les bornes d'une page

Les pages se comptent à partir de 1, les indices à partir de 0. La page 1
commence donc à l'indice 0, et chaque page saute les `page_size` éléments
des pages précédentes (tâche 0) :

```python
def index_range(page: int, page_size: int) -> Tuple[int, int]:
    start = (page - 1) * page_size   # éléments des pages précédentes, à sauter
    end = start + page_size          # début de la page suivante, exclu
    return (start, end)
```

| Page (taille 3) | Bornes | Éléments de `ABCDEFGHIJ` |
| --- | --- | --- |
| 1 | `(0, 3)` | A B C |
| 2 | `(3, 6)` | D E F |
| 4 | `(9, 12)` | J |
| 5 | `(12, 15)` | aucun |

### Renvoyer la page

```python
def get_page(self, page: int = 1, page_size: int = 10) -> List[List]:
    assert isinstance(page, int) and page > 0        # entier strictement positif
    assert isinstance(page_size, int) and page_size > 0
    start, end = index_range(page, page_size)        # déballe le tuple
    return self.dataset()[start:end]                 # tranche : [] hors limites
```

- `page = 1` et `page_size = 10` sont des **valeurs par défaut**, prises
  quand l'appel omet l'argument.
- Les `assert` refusent `"2"` (un texte), `0` ou un nombre négatif.
- La tranche gère seule le cas d'une page au-delà de la fin : elle renvoie
  `[]`.

### Le cache

`self.dataset()` lit le CSV au premier appel, retire la ligne d'en-têtes et
garde le résultat dans `self.__dataset`. Les appels suivants renvoient la
liste déjà en mémoire : le fichier n'est lu qu'une fois. Ce principe
s'appelle un **cache**.

### Erreurs fréquentes

- **Oublier `page - 1`** : la page 1 sauterait les 10 premiers éléments.
- **Tester la fin des données à la main** : inutile, la tranche renvoie déjà
  `[]`.
- **Croire que `isinstance(x, int)` écarte les booléens** : en Python,
  `True` est un entier qui vaut 1. `get_page(True, 2)` passe les `assert`
  et renvoie la page 1.

## Chapitre 3 — Pagination hypermédia

### Le principe

Une réponse **hypermédia** accompagne les données des informations qui
permettent de naviguer : page suivante, page précédente, nombre total de
pages. Le client n'a rien à deviner, il suit ce que la réponse lui indique.
Ce principe s'appelle **HATEOAS** (*Hypermedia As The Engine Of Application
State*).

```python
def get_hyper(self, page: int = 1, page_size: int = 10) -> Dict:
    data = self.get_page(page, page_size)                     # valide les arguments
    total_pages = math.ceil(len(self.dataset()) / page_size)  # arrondi supérieur
    return {
        "page_size": len(data),                               # taille réelle
        "page": page,
        "data": data,
        "next_page": page + 1 if page < total_pages else None,
        "prev_page": page - 1 if page > 1 else None,
        "total_pages": total_pages,
    }
```

### Les métadonnées

- `total_pages` : 19 418 lignes en pages de 3 font 6 472,67 pages ; la
  dernière, incomplète, compte quand même : `math.ceil` donne 6 473.
- `page_size` : la taille **réelle** de la page renvoyée. La page 6 473 en
  taille 3 n'a que 2 lignes ; une page au-delà de la fin en a 0.
- `next_page`, `prev_page` : `None` aux extrémités. Testé : la page 1 a
  `prev_page: None`, la page 6 473 a `next_page: None`.

`valeur_si_vrai if condition else valeur_si_faux` est une **expression
conditionnelle** : elle choisit une valeur en une ligne.

### Erreurs fréquentes

- **Calculer `total_pages` avant de valider** : `get_hyper(1, 0)`
  diviserait par zéro. Appeler `get_page` d'abord fait échouer son `assert`
  avant la division (vérifié : `AssertionError`).
- **Division entière** : `19418 // 3` donne 6 472 et oublie la dernière
  page.

## Chapitre 4 — Pagination résistante aux suppressions

### Le problème

Avec une pagination par numéro de page, une suppression **décale** toutes
les lignes suivantes. Si le client a lu la page 1 et qu'une ligne de cette
page est supprimée, la première ligne de l'ancienne page 2 glisse en page 1 :
le client ne la verra jamais.

### La solution : paginer par position

On indexe chaque ligne par sa **position d'origine**, dans un dictionnaire
`{position: ligne}`. Supprimer une ligne retire sa clé, mais ne change pas
les positions des autres. Le client ne demande plus un numéro de page mais
une position de départ, et la réponse lui indique où reprendre
(`next_index`) : c'est le principe de la **pagination par curseur**.

```python
total = len(self.dataset())          # positions d'origine, jamais modifiées
assert 0 <= index < total
position = index                     # curseur de parcours
while len(data) < page_size and position < total:
    if position in indexed:          # position supprimée : on la saute
        data.append(indexed[position])
    position += 1                    # on avance dans tous les cas
# next_index = position : juste après la dernière position examinée
```

| Demande (taille 2) | Positions examinées | `next_index` |
| --- | --- | --- |
| `index=3` | 3, 4 | 5 |
| `index=3`, position 3 supprimée | 3 sautée, 4, 5 | 6 |
| `index=5`, position 3 supprimée | 5, 6 : page inchangée | 7 |

Le fichier `3-main.py` le montre : après la suppression, le dictionnaire
passe de 19 418 à 19 417 entrées, et la page qui commence à la position 5
reste identique.

### La boucle `while`

`while condition:` répète un bloc tant que la condition est vraie. Les deux
conditions arrêtent la boucle soit quand la page est pleine, soit quand on
atteint la fin des données ; sans la seconde, une page demandée près de la
fin ne se terminerait jamais.

### Erreurs fréquentes

- **`len` du dictionnaire comme borne** : il rétrécit à chaque suppression,
  alors que les positions restent les mêmes. La dernière ligne deviendrait
  inaccessible.
- **`indexed[position]` sans test** : une position supprimée lève
  `KeyError` ; `position in indexed` évite l'erreur.
- **Boucle sans borne de fin** : sans `position < total`, la boucle ne
  s'arrête pas quand il reste moins de `page_size` lignes.

## Récapitulatif

| Tâche | Fonction | Ce qu'elle renvoie |
| --- | --- | --- |
| 0 | `index_range(page, page_size)` | Les bornes `(start, end)` d'une page |
| 1 | `Server.get_page(page, page_size)` | Les lignes de la page, `[]` hors limites |
| 2 | `Server.get_hyper(page, page_size)` | La page et ses métadonnées de navigation |
| 3 | `Server.get_hyper_index(index, page_size)` | Les lignes à partir d'une position, et `next_index` |

## Auto-évaluation

### Questions

- Q1. Pourquoi paginer une API ?
- Q2. Quelles sont les bornes de la page 3 en taille 10 ?
- Q3. Que renvoie `data[12:15]` sur une liste de 10 éléments ?
- Q4. À quoi sert le cache de `dataset()` ?
- Q5. Pourquoi `math.ceil` pour `total_pages` ?
- Q6. Que vaut `page_size` dans la réponse pour une page au-delà de la fin ?
- Q7. Que signifie HATEOAS, en une phrase ?
- Q8. Pourquoi `get_hyper` appelle-t-il `get_page` avant de diviser ?
- Q9. Pourquoi une suppression fait-elle sauter une ligne avec la
  pagination par page ?
- Q10. Pourquoi la borne est-elle `len(self.dataset())` et pas
  `len(self.indexed_dataset())` ?
- Q11. Pourquoi `next_index` peut-il dépasser `index + page_size` ?
- Q12. Comment lire l'attribut privé `__dataset` depuis l'extérieur ?

### Réponses

- R1. Pour n'envoyer que ce qui est affiché : moins de données, des
  réponses plus rapides, un coût qui ne grandit pas avec la base.
- R2. `(20, 30)`.
- R3. `[]`, sans erreur.
- R4. Lire le fichier CSV une seule fois ; les appels suivants découpent la
  liste en mémoire.
- R5. La dernière page, incomplète, doit être comptée.
- R6. `0` : c'est la taille de ce qui est renvoyé, pas celle demandée.
- R7. La réponse indique au client comment naviguer, il n'a rien à deviner.
- R8. Son `assert` refuse `page_size = 0` avant la division par zéro.
- R9. Les lignes suivantes se décalent d'un rang : la première de la page
  suivante glisse dans une page déjà lue.
- R10. Le dictionnaire rétrécit à chaque suppression, pas les positions
  d'origine.
- R11. Les positions supprimées sautées sont comptées dans le parcours.
- R12. Par son nom transformé : `objet._Server__dataset`.
