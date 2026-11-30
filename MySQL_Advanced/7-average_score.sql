-- Tâche 7 : procédure ComputeAverageScoreForUser qui calcule et enregistre la moyenne d'un élève
-- Supprime la procédure si elle existe déjà, pour pouvoir relancer le script
DROP PROCEDURE IF EXISTS ComputeAverageScoreForUser;
-- Crée la procédure : enregistre dans users la moyenne des notes de l'élève
DELIMITER $$
CREATE PROCEDURE ComputeAverageScoreForUser(IN user_id INT)
BEGIN
    UPDATE users
    SET average_score = (
        SELECT AVG(score) FROM corrections WHERE corrections.user_id = user_id
    )
    WHERE id = user_id;
END$$
DELIMITER ;
