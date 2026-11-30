-- Tâche 6 : procédure AddBonus qui ajoute une correction pour un élève
-- Supprime la procédure si elle existe déjà, pour pouvoir relancer le script
DROP PROCEDURE IF EXISTS AddBonus;
-- Crée la procédure : enregistre le projet s'il est nouveau, puis la correction
DELIMITER $$
CREATE PROCEDURE AddBonus(IN user_id INT, IN project_name VARCHAR(255), IN score INT)
BEGIN
    DECLARE found_project_id INT;

    IF NOT EXISTS (SELECT 1 FROM projects WHERE name = project_name) THEN
        INSERT INTO projects (name) VALUES (project_name);
    END IF;

    SELECT id INTO found_project_id FROM projects WHERE name = project_name;

    INSERT INTO corrections (user_id, project_id, score)
    VALUES (user_id, found_project_id, score);
END$$
DELIMITER ;
