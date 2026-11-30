-- Tâche 2 : classe les pays d'origine des groupes par nombre de fans
-- Additionne les fans par pays d'origine, du plus grand total au plus petit
SELECT origin, SUM(fans) AS nb_fans
FROM metal_bands
GROUP BY origin
ORDER BY nb_fans DESC;
