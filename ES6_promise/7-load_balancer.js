// Tâche 7 : garder la réponse du serveur le plus rapide

// Renvoie une promesse réglée comme la première des deux qui se règle
export default function loadBalancer(chinaDownload, USDownload) {
  return Promise.race([chinaDownload, USDownload]);
}
