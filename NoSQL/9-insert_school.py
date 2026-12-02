#!/usr/bin/env python3
"""
Insertion d'un document dans une collection MongoDB.
"""


def insert_school(mongo_collection, **kwargs):
    """
    Insère un document construit à partir des arguments nommés reçus.

    Renvoie l'identifiant _id attribué au nouveau document.
    """
    return mongo_collection.insert_one(kwargs).inserted_id
