#!/usr/bin/env python3
"""
Recherche des écoles qui enseignent un sujet donné.
"""


def schools_by_topic(mongo_collection, topic):
    """
    Renvoie la liste des écoles dont la liste topics contient le sujet.

    La liste est vide si aucune école n'enseigne ce sujet.
    """
    return list(mongo_collection.find({"topics": topic}))
