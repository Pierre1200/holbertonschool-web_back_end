# MySQL advanced

Fonctionnalités avancées de MySQL : contraintes de tables, index, procédures
stockées et fonctions, vues, déclencheurs (*triggers*).

## Contraintes

- MySQL 8.0, sur Ubuntu 20.04 LTS côté correction.
- Chaque fichier commence par un commentaire décrivant la tâche, et chaque
  requête est précédée d'un commentaire.
- Mots-clés SQL en majuscules (`SELECT`, `WHERE`…).
- Chaque fichier se termine par un saut de ligne.

## Exécuter une tâche

Depuis la racine du dépôt, services démarrés (voir le
[`README.md` racine](../README.md)) :

```bash
./scripts/run-sql.sh MySQL_Advanced/0-uniq_users.sql holberton
```

## Tâches

| Fichier | Objet |
| --- | --- |
| `0-uniq_users.sql` | Table `users` avec une adresse e-mail unique |
| `1-country_users.sql` | Table `users` avec un pays limité à `US`, `CO` ou `TN` |
| `2-fans.sql` | Pays d'origine des groupes classés par nombre total de fans |
| `3-glam_rock.sql` | Groupes de Glam rock classés par longévité jusqu'en 2024 |
| `4-store.sql` | Déclencheur qui diminue le stock d'un article après chaque commande |
| `5-valid_email.sql` | Déclencheur qui remet `valid_email` à 0 quand l'adresse e-mail change |
| `6-bonus.sql` | Procédure `AddBonus` qui ajoute une correction, en créant le projet si besoin |
| `7-average_score.sql` | Procédure `ComputeAverageScoreForUser` qui calcule et enregistre la moyenne d'un élève |
| `8-index_my_names.sql` | Index `idx_name_first` sur la première lettre de `name` |
| `9-index_name_score.sql` | Index `idx_name_first_score` sur la première lettre de `name` et sur `score` |
| `10-div.sql` | Fonction `SafeDiv` qui renvoie `a / b`, ou 0 si `b` vaut 0 |
| `11-need_meeting.sql` | Vue `need_meeting` des élèves sous 80 sans rendez-vous depuis plus d'un mois |
| `100-average_weighted_score.sql` | Procédure `ComputeAverageWeightedScoreForUser` qui calcule et enregistre la moyenne pondérée d'un élève |
| `101-average_weighted_score.sql` | Procédure `ComputeAverageWeightedScoreForUsers` qui calcule et enregistre la moyenne pondérée de tous les élèves |
