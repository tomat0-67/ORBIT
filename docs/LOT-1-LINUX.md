# Audit du lot 1

## Corrections
DEV teste la liste vide, les noms Unicode, les erreurs, les limites, le texte invalide et la fermeture des handles. STUDY valide les données à la lecture et à l’écriture. La limite de 200 et la comparaison de l’état attendu sont contrôlées dans la transaction IndexedDB. Une donnée invalide est signalée et conservée. Un test d’interface utilisait un ancien libellé et a été corrigé.

## Migration IndexedDB
La version reste 1 avec le magasin `studyTasks`. Une future version devra migrer les données dans `onupgradeneeded` au sein de la transaction de mise à niveau. Tester chaque version source et les connexions bloquantes. Les connexions se ferment lors de `versionchange`. Prévoir export et restauration avant une transformation destructive.

## Résultats Linux
Sur Arch Linux rolling, dans une copie de travail avec les dépendances existantes et la gestion automatique des versions pnpm désactivée, le stockage pnpm en lecture seule émet un avertissement.

- `pnpm typecheck` a réussi.
- `pnpm test` a réussi avec 21 tests.
- `pnpm build` a réussi.
- `pnpm desktop:compile` a échoué avec `Disk quota exceeded (os error 122)` pendant la génération Tauri. Aucun binaire final validé.

Les tests utilisent une simulation IndexedDB et des doubles du plugin Tauri. Le lancement graphique et l’installation Arch restent à vérifier. Le contrôle de sécurité des chemins, liens symboliques et permissions reste à faire.
