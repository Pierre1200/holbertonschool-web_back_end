-- Tâche 9 : index idx_name_first_score sur la première lettre de name et sur score
-- Crée l'index composite : premier caractère de name, puis score
CREATE INDEX idx_name_first_score ON names (name(1), score);
