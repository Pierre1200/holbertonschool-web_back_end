#!/usr/bin/env python3
"""
Liste de tous les documents d'une collection MongoDB.
"""


def list_all(mongo_collection):
    """
    Renvoie la liste de tous les documents de la collection donnée.

    La liste est vide si la collection ne contient aucun document.
    """
    return list(mongo_collection.find())
