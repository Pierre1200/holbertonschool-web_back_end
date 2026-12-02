#!/usr/bin/env python3
"""
Mise à jour des sujets enseignés par une école.
"""


def update_topics(mongo_collection, name, topics):
    """
    Remplace la liste topics de tous les documents portant le nom donné.

    Les autres champs des documents restent inchangés.
    """
    mongo_collection.update_many({"name": name}, {"$set": {"topics": topics}})
