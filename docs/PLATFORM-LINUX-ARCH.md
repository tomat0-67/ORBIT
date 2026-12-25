# Cible Linux — Arch Linux

## Périmètre

Arch Linux est la première cible desktop de validation. Le dépôt comprend une application React/Vite et un shell Tauri 2. Un paquet natif Arch est préparé pour installer l’application, son icône et son entrée dans le menu. Sa construction et son lancement depuis le menu restent à valider sur Arch.

## Prérequis

Les paquets système Tauri 2 pour Arch sont :

```sh
sudo pacman -Syu
sudo pacman -S --needed \
  webkit2gtk-4.1 \
  base-devel \
  curl \
  wget \
  file \
  openssl \
  appmenu-gtk-module \
  libappindicator-gtk3 \
  librsvg \
  xdotool \
  git \
  nodejs \
  pnpm \
  rust
```

Le dépôt requiert Node.js 22.12 ou plus récent, pnpm 11.25.0 et Rust stable 1.90 ou plus récent. Si `pnpm` est introuvable, installe-le avec le script officiel :

```sh
curl -fsSL https://get.pnpm.io | sh -
```

Ferme puis rouvre le terminal après l’installation. Dans le dépôt, `pnpm --version` doit utiliser la version 11.25.0 épinglée dans `package.json`.

## Installer l’application et son icône

Depuis la racine du dépôt cloné :

```sh
cd packaging/arch
makepkg -si
```

`makepkg` construit puis installe le paquet Arch. Il installe le binaire, une entrée `.desktop` et l’icône ORBIT dans le thème hicolor. Une fois l’installation terminée, recherche **ORBIT** dans le menu des applications et lance-le depuis son icône.

Cette procédure compile les sources sur l’ordinateur. Aucun paquet préconstruit téléchargeable ni publication AUR n’est fourni pour le moment. Le paquet et l’entrée du menu n’ont pas encore été construits et vérifiés sur une installation Arch propre.

## Accéder aux versions et lancer l’application

Depuis l’accueil d’ORBIT, clique sur **Télécharger ORBIT** pour ouvrir les versions publiées dans le navigateur. Aucun paquet binaire préconstruit n’est publié actuellement. Si un AppImage est publié ultérieurement, sur GNOME télécharge-le, autorise son exécution dans ses propriétés, puis double-clique dessus. L’AppImage nécessitera toujours les bibliothèques système indiquées dans les prérequis.

Sur Arch, le paquet DEB n’est pas adapté : utilise le `PKGBUILD` ci-dessus pour construire et installer le paquet natif Arch. Une fois installé, ORBIT apparaît dans le menu GNOME et se lance comme une application ordinaire.

## Mettre à jour ORBIT sur Arch

Dans l’application, clique sur **Guide de mise à jour** pour ouvrir ces instructions dans le navigateur du bureau. Les mises à jour ne sont pas installées automatiquement : ferme ORBIT et sauvegarde tes données locales importantes avant la mise à jour. Dans le terminal, place-toi dans le dépôt cloné (adapte le chemin à ton installation), puis récupère les sources.

```sh
cd ~/ORBIT
git status
git pull --ff-only origin main
```

Si tu as des modifications locales ou si Git refuse la mise à jour, conserve tes fichiers et résous la situation avant de continuer. Ne lance pas de réinitialisation forcée.

Si ORBIT est installé avec le PKGBUILD, reconstruis et installe le paquet depuis le dépôt mis à jour.

```sh
cd packaging/arch
makepkg -si
```

Accepte l’installation du paquet lorsque pacman le propose. Le PKGBUILD récupère la branche distante main et peut donc inclure des changements plus récents que ton clone. Si pacman indique que la version est déjà installée, accepte la réinstallation pour remplacer le binaire. Relance ORBIT depuis le menu des applications.

Pour une installation de développement, depuis la racine du dépôt, lance `pnpm install` puis `pnpm desktop:dev`.

## Lancer en mode développement

À la racine du dépôt, et non dans `/home/` ou un autre dossier personnel :

```sh
pnpm install
pnpm desktop:dev
```

Le frontend navigateur seul se lance avec `pnpm dev`. Le sélecteur de dossier DEV est disponible uniquement dans l’application Tauri.

## Vérifications

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm desktop:compile
```

`desktop:compile` produit le binaire Rust release sans paquet système. `pnpm desktop:build` génère les formats AppImage et DEB configurés par Tauri; aucun format Arch n’est produit par cette commande.

## État des vérifications

- Compilation web et native release auparavant réussie sur Arch Linux rolling avec WebKitGTK 4.1.
- Les tests Vitest précédents comptaient 8 tests réussis.
- Le paquetage AppImage/DEB avait échoué dans l’environnement de travail avec `Read-only file system (os error 30)`.
- Le nouveau `PKGBUILD`, l’installation système et l’apparition d’ORBIT dans le menu n’ont pas encore été exécutés ni vérifiés.

## Sécurité et distribution

Le paquet lance l’application Tauri avec les permissions existantes : dialogue système et lecture des noms dans le dossier choisi. Il ne donne pas de permission d’écriture aux fichiers DEV. Le paquet Arch ne publie rien sur l’AUR et ne crée pas de release GitHub.

## Références

- [Prérequis Tauri 2 — Arch Linux](https://v2.tauri.app/start/prerequisites/)
- [Distribution Tauri 2 — AUR](https://v2.tauri.app/distribute/aur/)
- [Icônes d’application Tauri](https://v2.tauri.app/develop/icons/)
