-- Tâche 5 : déclencheur qui invalide l'adresse e-mail quand elle change
-- Remet valid_email à 0 avant toute modification qui change l'adresse e-mail
DELIMITER $$
CREATE TRIGGER reset_valid_email
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    IF NEW.email <> OLD.email THEN
        SET NEW.valid_email = 0;
    END IF;
END$$
DELIMITER ;
