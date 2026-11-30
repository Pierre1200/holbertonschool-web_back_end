-- Tâche 3 : groupes de Glam rock classés par longévité jusqu'en 2024
-- Calcule la durée d'activité de chaque groupe de Glam rock, de la plus longue à la plus courte
SELECT band_name, IFNULL(split, 2024) - formed AS lifespan
FROM metal_bands
WHERE style LIKE '%Glam rock%'
ORDER BY lifespan DESC;
