# Explorateur Linux

L’arbre charge un répertoire à son ouverture. Actualiser recharge la racine et vide le cache. La recherche porte sur les entrées déjà chargées, avec 200 résultats maximum. Les fichiers récents restent dans la session et sont effacés au changement de projet ou à l’actualisation. Aucun chemin ni droit n’est restauré au démarrage.

L’affichage commence par 200 entrées par dossier et propose « Afficher plus ». Le plugin Tauri renvoie toujours la liste complète du répertoire demandé. Une mesure synthétique de recherche avec 1 000, 10 000 et 100 000 noms et arrêt à 200 résultats a pris respectivement 0,223, 0,047 et 0,027 ms. Ces mesures ponctuelles ne représentent pas les temps d’accès disque ou de rendu. Une recherche sans résultat doit examiner toutes les entrées.

Les extensions sont affichées. Le contrat prévoit une taille facultative, actuellement inconnue avec readDir. Aucune permission supplémentaire n’est accordée pour obtenir les métadonnées. L’aperçu conserve la limite de 512 Kio et la validation UTF-8. Les liens symboliques et les très grands répertoires nécessitent une validation native supplémentaire.

## Vérification

TypeScript et les trois tests de l’explorateur ont réussi sur une copie locale. La suite complète a rencontré un ancien test d’interface cherchant ORBIT STUDY. Le lancement graphique Tauri sur Arch reste à valider.
