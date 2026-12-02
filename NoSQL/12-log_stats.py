#!/usr/bin/env python3
"""
Statistiques sur les journaux Nginx stockés dans la collection logs.nginx.
"""
from pymongo import MongoClient

if __name__ == "__main__":
    client = MongoClient('mongodb://localhost:27017/')
    nginx = client.logs.nginx

    print("{} logs".format(nginx.count_documents({})))
    print("Methods:")
    for method in ["GET", "POST", "PUT", "PATCH", "DELETE"]:
        count = nginx.count_documents({"method": method})
        print("\tmethod {}: {}".format(method, count))
    status = nginx.count_documents({"method": "GET", "path": "/status"})
    print("{} status check".format(status))
