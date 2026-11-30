#!/usr/bin/env sh
# Exécute un fichier SQL dans le conteneur MySQL du projet.
# Usage : ./scripts/run-sql.sh <fichier.sql> [base]
set -eu

if [ "$#" -lt 1 ] || [ "$#" -gt 2 ]; then
  echo "Usage : $0 <fichier.sql> [base]" >&2
  exit 1
fi

sql_file=$1
if [ ! -f "$sql_file" ]; then
  echo "Fichier introuvable : $sql_file" >&2
  exit 1
fi

project_dir=$(cd "$(dirname "$0")/.." && pwd)
shift

# Le mot de passe est lu dans l'environnement du conteneur, jamais sur la machine hôte.
# utf8mb4 côté client : sans lui, les accents des données sont corrompus.
docker compose -f "$project_dir/compose.yaml" exec -T db \
  sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" exec mysql -uroot --default-character-set=utf8mb4 "$@"' sh "$@" \
  < "$sql_file"
