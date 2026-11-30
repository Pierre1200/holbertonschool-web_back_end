-- Tâche 8 : index idx_name_first sur la première lettre de name dans la table names
-- Crée l'index sur le premier caractère de name pour accélérer les recherches par initiale
CREATE INDEX idx_name_first ON names (name(1));
