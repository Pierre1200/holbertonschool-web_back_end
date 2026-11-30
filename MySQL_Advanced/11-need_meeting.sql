-- Tâche 11 : vue need_meeting des élèves à rencontrer
-- Crée ou remplace la vue : note sous 80 et aucun rendez-vous depuis plus d'un mois
CREATE OR REPLACE VIEW need_meeting AS
SELECT name
FROM students
WHERE score < 80
AND (last_meeting IS NULL OR last_meeting < SUBDATE(CURDATE(), INTERVAL 1 MONTH));
