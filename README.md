# ORBIT

ORBIT est une application desktop locale pour développer et suivre des devoirs sur un même appareil.

Elle comprend pour le moment deux espaces :

- **DEV** : choisir un dossier, parcourir ses sous-dossiers et lire un aperçu textuel en lecture seule.
- **STUDY** : créer, terminer, rouvrir et supprimer des devoirs, enregistrés localement.

Cette première version utilise Tauri 2 et React. Aucun compte, synchronisation, stockage cloud, Git ou éditeur n’est encore configuré.

Les données STUDY de ce prototype sont locales et ne sont ni synchronisées ni chiffrées par ORBIT. L’authentification n’est pas configurée.

## Installer ORBIT sur Arch Linux

Ces étapes construisent ORBIT depuis les sources et installent l’application avec `pacman`.

### 1. Installer les prérequis

Dans un terminal :

```sh
sudo pacman -Syu
sudo pacman -S --needed \
  base-devel git rust nodejs pnpm \
  webkit2gtk-4.1 openssl curl wget file librsvg \
  appmenu-gtk-module libappindicator-gtk3 xdotool
```

ORBIT nécessite :

- Node.js 22.12 ou plus récent ;
- pnpm 11.25.0 ;
- Rust stable 1.90 ou plus récent ;
- les bibliothèques Tauri/WebKitGTK indiquées ci-dessus.

Si `pnpm` n’est pas disponible après l’installation, installe-le avec son script officiel :

```sh
curl -fsSL https://get.pnpm.io | sh -
```

Ferme puis rouvre le terminal, puis vérifie les versions :

```sh
node --version
pnpm --version
rustc --version
```

### 2. Télécharger les sources

Clone le dépôt dans ton dossier personnel :

```sh
cd ~
git clone https://github.com/tomat0-67/ORBIT.git
cd ORBIT
git status
```

Si tu possèdes déjà une copie, retourne dans celle-ci avec `cd` au lieu de la cloner de nouveau.

### 3. Construire et installer

Installe les dépendances JavaScript et construis le paquet Arch depuis le dépôt :

```sh
pnpm install --frozen-lockfile
cd packaging/arch
makepkg -si
```

Pendant `makepkg -si`, pacman peut demander une confirmation avant l’installation. Accepte uniquement après avoir vérifié les changements proposés.

Le paquet installe :

- le binaire `/usr/bin/orbit`;
- l’entrée GNOME `/usr/share/applications/orbit.desktop`;
- l’icône `/usr/share/icons/hicolor/128x128/apps/orbit.png`.

Aucun paquet binaire préconstruit, package AUR ou mise à jour automatique n’est fourni pour le moment.

### 4. Lancer ORBIT

Depuis GNOME, appuie sur la touche Super, recherche **ORBIT**, puis ouvre son icône.

Tu peux aussi lancer l’application dans un terminal :

```sh
orbit
```

### 5. Vérifier l’installation

```sh
pacman -Qi orbit
command -v orbit
```

Les deux commandes doivent afficher des informations sur le paquet `orbit` et le chemin `/usr/bin/orbit`.

### 6. Désinstaller ORBIT

```sh
sudo pacman -R orbit
```

Cette commande retire le binaire, l’entrée du menu et l’icône. Les données locales STUDY restent sur ton appareil tant que tu ne les supprimes pas séparément.

## Télécharger ou mettre à jour

Dans l’application, utilise les boutons de l’accueil :

- **Télécharger ORBIT** ouvre la page des versions GitHub.
- **Guide de mise à jour** ouvre les instructions adaptées à Linux.

Sur Arch, ferme l’application, récupère les nouvelles sources et reconstruis le paquet :

```sh
cd ~/ORBIT
git pull --ff-only origin main
cd packaging/arch
makepkg -si
```

Le détail des commandes et précautions est disponible dans le [guide Arch](docs/PLATFORM-LINUX-ARCH.md).

## Dépannage rapide

| Problème | Vérification |
| --- | --- |
| `pnpm` est introuvable | Ouvre un nouveau terminal, puis exécute `pnpm --version`. |
| `makepkg` manque une dépendance | Vérifie la section des prérequis et relance `makepkg -si`. |
| ORBIT n’apparaît pas dans GNOME | Déconnecte-toi/reconnecte-toi ou relance GNOME avec un nouveau terminal; vérifie `/usr/share/applications/orbit.desktop`. |
| ORBIT ne démarre pas | Lance `orbit` dans un terminal et conserve le message d’erreur. |
| Les données STUDY ont disparu | Vérifie que tu utilises le même utilisateur Linux et le même profil graphique. |
| Une mise à jour refuse d’être appliquée | N’utilise pas `git reset --hard`; conserve les modifications locales et consulte le guide. |

## Développement

Prérequis sur Arch :

- les paquets Tauri/WebKitGTK indiqués dans le [guide Arch](docs/PLATFORM-LINUX-ARCH.md)
- Rust 1.90 ou plus récent
- Node.js 22.12 ou plus récent
- pnpm 11.25

Puis, à la racine du dépôt :

```sh
pnpm install
pnpm desktop:dev
```

Pour lancer uniquement l’interface web :

```sh
pnpm dev
```

La sélection des dossiers locaux nécessite l’application desktop Tauri.

## Vérifications

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm desktop:compile
```

`desktop:compile` produit un binaire release sans paquet système. `desktop:build` tente de produire les paquets AppImage et DEB configurés par Tauri.

## Documentation

- [Spécifications](specs.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Linux / Arch](docs/PLATFORM-LINUX-ARCH.md)
- [Progression](docs/PROGRESS.md)
- [Feuille de route](docs/ROADMAP.md)
- [Décisions](docs/DECISIONS.md)
- [Stockage](docs/STORAGE.md)
- [Sécurité](docs/SECURITY.md)
