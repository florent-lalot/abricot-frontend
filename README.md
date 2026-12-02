# Abricot — Front-end (Next.js)

Interface web de **Abricot**, un outil de gestion de projets et de tâches.
Ce dépôt contient le front-end, qui s'appuie sur le backend Express/Prisma fourni (dépôt séparé).

> Statut : authentification, projets, tâches, commentaires, tableau de bord (liste et Kanban) et vue calendrier sont intégrés. La génération de tâches par IA (Mistral + RAG) fait l'objet d'une étape ultérieure.

## Prérequis

- Node.js 20 ou plus récent
- Le backend Abricot lancé en local (port 8000 par défaut)

## Lancer le projet

### 1. Backend (dépôt séparé)

```bash
cd backend
npm install
npm run db:push     # crée la base SQLite
npm run seed        # données de démonstration
npm run dev         # http://localhost:8000
```

### 2. Front-end

```bash
cd frontend
npm install
```

Créer le fichier `.env.local` à la racine du front (non versionné) :

```
API_URL=http://localhost:8000
```

Puis :

```bash
npm run dev         # http://localhost:3000
```

### Comptes de démonstration

Tous les comptes du seed utilisent le mot de passe `P@ssword123` :
`alice@example.com`, `bob@example.com`, `caroline@example.com`, `david@example.com`.

### Scripts

| Commande               | Rôle                                     |
| ---------------------- | ---------------------------------------- |
| `npm run dev`          | Serveur de développement                 |
| `npm run build`        | Build de production                      |
| `npm run start`        | Lance le build de production             |
| `npm run lint`         | Analyse ESLint                           |
| `npm run format`       | Formate le code avec Prettier            |
| `npm run format:check` | Vérifie le format (utilisé avant commit) |

## Architecture

```
src/
├── app/                    Routes (App Router)
│   ├── (auth)/             Pages publiques : connexion, inscription
│   ├── (app)/              Pages protégées : tableau de bord, projets, compte
│   ├── logout/route.ts     Suppression du cookie de session
│   └── not-found.tsx       Page 404
├── actions/                Server Actions : toutes les écritures vers l'API
├── components/             Composants React, rangés par domaine
│   ├── auth/ account/ layout/ projects/ tasks/ dashboard/
│   └── ui/                 Composants génériques (Modal, Field, Avatar…)
├── lib/                    Lecture des données, types, utilitaires
└── proxy.ts                Protection des routes (redirige si pas de session)
```

Principe : les **lectures** se font dans les composants serveur via `src/lib`, les **écritures** via les Server Actions de `src/actions`. Les composants clients (`"use client"`) ne servent que pour l'interactivité (fenêtres, menus, filtres, formulaires).

## Choix techniques

- **Session** : le token JWT est stocké dans un cookie `httpOnly` (inaccessible au JavaScript du navigateur, donc protégé du vol par XSS). Il n'est jamais mis dans le `localStorage`.
- **URL de l'API** : appelée uniquement côté serveur Next.js (`API_URL` sans préfixe `NEXT_PUBLIC_`), jamais exposée au navigateur.
- **Protection des routes** : `src/proxy.ts` redirige vers `/login` sans cookie. Une réponse 401 de l'API déconnecte l'utilisateur.
- **Filtres, recherche, vues** : stockés dans l'URL (`?status=`, `?q=`, `?vue=`, `?mois=`), ce qui permet le rechargement et le partage d'un lien.
- **Fenêtres modales** : élément HTML natif `<dialog>` (gestion du focus et de la touche Échap par le navigateur), sans librairie.

## Librairies

Aucune librairie d'interface externe n'est utilisée. Chaque dépendance du `package.json` est justifiée :

| Librairie                                                           | Rôle                                                                                    |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `next`, `react`, `react-dom`                                        | Framework imposé par le sujet (Next.js / React)                                         |
| `tailwindcss`, `@tailwindcss/turbopack`                             | Styles utilitaires, couleurs des maquettes déclarées comme variables dans `globals.css` |
| `typescript`, `@types/*`                                            | Typage des données de l'API, erreurs détectées avant exécution                          |
| `eslint`, `eslint-config-next`                                      | Qualité du code (règles Next.js et accessibilité de base)                               |
| `prettier`, `eslint-config-prettier`, `prettier-plugin-tailwindcss` | Format de code unique, classes Tailwind triées automatiquement                          |

Les composants complexes (modales, menus déroulants, calendrier, Kanban) sont écrits à la main pour éviter des dépendances supplémentaires et garder la maîtrise de l'accessibilité.

## Accessibilité (WCAG 2.1 AA)

- Langue du document `fr`, repères (`header`, `nav`, `main`, `footer`), lien d'évitement « Aller au contenu principal ».
- Champs de formulaire avec `label`, messages d'erreur reliés (`aria-describedby`, `aria-invalid`, `role="alert"`).
- Navigation et menus utilisables au clavier ; page courante signalée (`aria-current`).
- Barres de progression avec `role="progressbar"`, icônes décoratives masquées, noms lisibles par les lecteurs d'écran.
- Contrastes des couleurs vérifiés (4,5:1 minimum pour le texte) ; deux couleurs des maquettes ont été légèrement foncées pour y répondre.
- Mise en page adaptée de 375 px (téléphone) à 1440 px (bureau).

## Écarts et points à valider avec le mentor

- Le bouton « IA » des maquettes n'est pas intégré à ce stade.
- La progression d'un projet est calculée avec un appel API par projet (la liste des projets ne renvoie que le total de tâches).
- Le backend n'accepte pas de statut à la création d'une tâche : le front crée la tâche puis met à jour son statut. Les maquettes ne proposent pas de priorité, donc les tâches créées sont de priorité « Moyenne ».
- Le formulaire d'inscription des maquettes n'a pas de champ « Nom » (facultatif ici) ; « Mot de passe oublié » n'a pas de route backend.
- Les contours gris très clair des champs de saisie (maquettes) n'atteignent pas le contraste de 3:1 recommandé pour les composants d'interface.
- Aucune maquette pour la suppression d'un projet (la route backend existe).
