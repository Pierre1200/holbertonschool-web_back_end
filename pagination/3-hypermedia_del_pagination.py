#!/usr/bin/env python3
"""
Pagination hypermédia résistante aux suppressions : la page suivante reprend
à une position du jeu de données d'origine, et non à un numéro de page.
"""

import csv
from typing import Dict, List


class Server:
    """Server class to paginate a database of popular baby names.
    """
    DATA_FILE = "Popular_Baby_Names.csv"

    def __init__(self):
        self.__dataset = None
        self.__indexed_dataset = None

    def dataset(self) -> List[List]:
        """Cached dataset
        """
        if self.__dataset is None:
            with open(self.DATA_FILE) as f:
                reader = csv.reader(f)
                dataset = [row for row in reader]
            self.__dataset = dataset[1:]

        return self.__dataset

    def indexed_dataset(self) -> Dict[int, List]:
        """Dataset indexed by sorting position, starting at 0
        """
        if self.__indexed_dataset is None:
            dataset = self.dataset()
            self.__indexed_dataset = {
                i: dataset[i] for i in range(len(dataset))
            }
        return self.__indexed_dataset

    def get_hyper_index(self, index: int = None, page_size: int = 10) -> Dict:
        """
        Renvoie page_size lignes à partir de la position index, en sautant les
        positions supprimées, avec la position où reprendre la page suivante.
        """
        if index is None:
            index = 0
        total = len(self.dataset())
        assert 0 <= index < total
        indexed = self.indexed_dataset()
        data = []
        position = index
        while len(data) < page_size and position < total:
            if position in indexed:
                data.append(indexed[position])
            position += 1
        return {
            "index": index,
            "data": data,
            "page_size": page_size,
            "next_index": position,
        }
