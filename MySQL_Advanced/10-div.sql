-- Tâche 10 : fonction SafeDiv qui divise a par b, ou renvoie 0 si b vaut 0
-- Supprime la fonction si elle existe déjà, pour pouvoir relancer le script
DROP FUNCTION IF EXISTS SafeDiv;
-- Crée la fonction : renvoie 0 quand le diviseur est nul, sinon le quotient
DELIMITER $$
CREATE FUNCTION SafeDiv(a INT, b INT)
RETURNS FLOAT
DETERMINISTIC
BEGIN
    IF b = 0 THEN
        RETURN 0;
    END IF;
    RETURN a / b;
END$$
DELIMITER ;
