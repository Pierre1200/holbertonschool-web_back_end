#!/usr/bin/env python3
"""
Calcul des indices de découpage d'une page dans une liste.
"""

from typing import Tuple


def index_range(page: int, page_size: int) -> Tuple[int, int]:
    """
    Renvoie les indices de début et de fin de la page demandée.

    Les pages sont numérotées à partir de 1 ; l'indice de fin est exclu,
    comme dans une tranche de liste Python.
    """
    start = (page - 1) * page_size
    end = start + page_size
    return (start, end)
