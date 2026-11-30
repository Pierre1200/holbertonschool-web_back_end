-- Tâche 13 : procédure ComputeAverageWeightedScoreForUsers qui calcule et enregistre la moyenne pondérée de tous les élèves
-- Supprime la procédure si elle existe déjà, pour pouvoir relancer le script
DROP PROCEDURE IF EXISTS ComputeAverageWeightedScoreForUsers;
-- Crée la procédure : enregistre pour chaque élève la moyenne des notes pondérée par le poids des projets
DELIMITER $$
CREATE PROCEDURE ComputeAverageWeightedScoreForUsers()
BEGIN
    UPDATE users
    SET average_score = (
        SELECT SUM(corrections.score * projects.weight) / SUM(projects.weight)
        FROM corrections
        JOIN projects ON projects.id = corrections.project_id
        WHERE corrections.user_id = users.id
    );
END$$
DELIMITER ;
