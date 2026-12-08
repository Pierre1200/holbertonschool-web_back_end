# ES6 classes — fiche

Une section par notion du projet : ce que c'est, la syntaxe tirée des
tâches, quand s'en servir, et les questions qu'on peut te poser.

## Commandes

Depuis `ES6_classes/`, sauf mention contraire.

| But | Commande |
| --- | --- |
| Passer sur Node 20 (à chaque nouveau terminal) | `nvm use` |
| Installer les dépendances | `npm install` |
| Lancer le test d'une tâche | `npm run dev 0-main.js` |
| Contrôler une tâche avec ESLint | `npm run lint 0-classroom.js` |
| Régénérer la fiche en PDF (depuis la racine) | `./scripts/build-cheatsheet-pdf.py docs/cheatsheet-es6-classes.md` |

## 1. Définir une classe

**En bref.** Une classe est un moule à objets : elle décrit ce que contiennent
et ce que savent faire les objets qu'on en tire. `new` fabrique un exemplaire,
appelé instance, en passant les arguments au `constructor`.

```js
export default class ClassRoom {       // export par défaut : un seul par fichier
  constructor(maxStudentsSize) {       // appelé par new, reçoit les arguments
    this._maxStudentsSize = maxStudentsSize; // this : l'objet en construction
  }
}
```

```js
const room = new ClassRoom(10);  // fabrique une instance
room._maxStudentsSize;           // 10
```

**Quand s'en servir.** Dès que plusieurs objets partagent la même structure et
les mêmes traitements. Pour une donnée seule et sans comportement, un objet
littéral suffit.

**Questions**

- *Que fait `new` exactement ?* — Il crée un objet vide, le lie au prototype de
  la classe, exécute le `constructor` avec `this` pointant sur cet objet, puis
  renvoie l'objet.
- *Que vaut une classe sans `constructor` ?* — Elle en reçoit un implicite et
  vide : `new` fonctionne, mais les arguments passés sont perdus.
- *Pourquoi le tiret bas de `_maxStudentsSize` ?* — Une convention qui signale
  « usage interne ». Le langage ne protège rien : la propriété reste lisible et
  modifiable de l'extérieur.
- *Classe ou fonction constructrice ?* — Même mécanisme de prototypes dessous.
  La classe est une écriture plus lisible, et elle interdit l'appel sans `new`.

## Glossaire

- **Classe** — Moule décrivant la structure et les méthodes d'une famille d'objets.
- **Constructeur** — Méthode appelée par `new`, où les arguments sont rangés dans l'objet.
- **Export par défaut** — Valeur principale d'un module, importée sans accolades.
- **Instance** — Objet fabriqué à partir d'une classe par `new`.
- **Propriété** — Couple nom et valeur porté par un objet.
- **`this`** — Dans un constructeur ou une méthode, l'objet sur lequel on travaille.
