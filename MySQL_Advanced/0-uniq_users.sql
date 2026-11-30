-- Tâche 0 : table users dont l'adresse e-mail est unique
-- Crée la table users si elle n'existe pas encore
CREATE TABLE IF NOT EXISTS users (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255)
);
