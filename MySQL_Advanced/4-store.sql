-- Tâche 4 : déclencheur qui diminue le stock d'un article à chaque commande
-- Retire la quantité commandée du stock de l'article après chaque nouvelle commande
CREATE TRIGGER update_stock_after_order
AFTER INSERT ON orders
FOR EACH ROW
UPDATE items SET quantity = quantity - NEW.number WHERE name = NEW.item_name;
