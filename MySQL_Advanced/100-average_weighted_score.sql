-- Tâche 12 : procédure ComputeAverageWeightedScoreForUser qui calcule et enregistre la moyenne pondérée d'un élève
-- Supprime la procédure si elle existe déjà, pour pouvoir relancer le script
DROP PROCEDURE IF EXISTS ComputeAverageWeightedScoreForUser;
-- Crée la procédure : enregistre dans users la moyenne des notes pondérée par le poids des projets
DELIMITER $$
CREATE PROCEDURE ComputeAverageWeightedScoreForUser(IN user_id INT)
BEGIN
    UPDATE users
    SET average_score = (
        SELECT SUM(corrections.score * projects.weight) / SUM(projects.weight)
        FROM corrections
        JOIN projects ON projects.id = corrections.project_id
        WHERE corrections.user_id = user_id
    )
    WHERE id = user_id;
END$$
DELIMITER ;
