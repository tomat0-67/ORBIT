# ORBIT

ORBIT est une application desktop locale pour développer et suivre des devoirs sur un même appareil.

Elle comprend pour le moment deux espaces :

- **DEV** : choisir un dossier, parcourir ses sous-dossiers et lire un aperçu textuel en lecture seule.
- **STUDY** : créer, terminer, rouvrir et supprimer des devoirs, enregistrés localement.

Cette première version utilise Tauri 2 et React. Aucun compte, synchronisation, stockage cloud, Git ou éditeur n’est encore configuré.

Les données STUDY de ce prototype sont locales et ne sont ni synchronisées ni chiffrées par ORBIT. L’authentification n’est pas configurée.

## Installer sur Arch Linux

Depuis le dépôt cloné, construis et installe le paquet Arch :

```sh
cd packaging/arch
makepkg -si
```

Après l’installation, ouvre **ORBIT** depuis le menu des applications GNOME.

Le paquet est construit depuis les sources de cet ordinateur. Aucun paquet binaire préconstruit, package AUR ou mise à jour automatique n’est fourni pour le moment.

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
