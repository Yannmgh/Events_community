# CommunityHub

Plateforme communautaire développée dans le cadre d'un TP de fin de formation React. Les membres peuvent devenir premium, proposer des compétences, se mettre en contact, échanger des messages privés, et organiser ou rejoindre des événements.

Le projet s'appuie sur une **API REST réelle** fournie par l'école (pas de backend fictif/mocké) : toute la logique métier (authentification, création d'événements, inscriptions, likes, gestion des statuts...) passe par de vrais appels réseau.

## Sommaire

- [Stack technique](#stack-technique)
- [Fonctionnalités](#fonctionnalités)
- [Ce qui est simulé (pas d'endpoint fourni)](#ce-qui-est-simulé-pas-dendpoint-fourni)
- [Comptes de démonstration](#comptes-de-démonstration)
- [Installation et lancement](#installation-et-lancement)
- [Tests](#tests)
- [Structure du projet](#structure-du-projet)
- [Déploiement](#déploiement)

## Stack technique

- **React 19** + **Vite** (build et dev server)
- **Redux Toolkit** pour l'état global (un slice par domaine métier, pattern `createAsyncThunk` + `pending/fulfilled/rejected`)
- **React Router v7** (routes protégées selon le statut : connecté / premium / admin, chargement des pages en `lazy()`)
- **react-hook-form** + **Yup** pour la validation des formulaires
- **react-icons** (Feather icons)
- **Oxlint** pour le lint
- **Vitest** + **React Testing Library** pour les tests unitaires
- API réelle du projet, authentifiée via deux en-têtes : `X-Project-Key` (toujours) et `X-Auth-Token` (une fois connecté)

## Fonctionnalités

**Compte et profil**
- Inscription, connexion, modification du profil
- Statuts : Membre, Organisateur, Admin (le passage Organisateur/Admin est décidé par le formateur, pas auto-attribuable)
- Passage Premium (paiement simulé)

**Réseau et messagerie** (réservé aux membres premium)
- Compétences : proposer une compétence avec un tarif journalier
- Contacts : demandes d'ajout, acceptation, annuaire des membres
- Messagerie privée entre contacts

**Événements** (Jour 2 du TP)
- Création d'un événement (réservé aux membres **premium et Organisateur**) : nom, catégorie, format (distanciel/présentiel), tarif (gratuit ou payant), nombre de places, dates de début/fin, image, description
- Liste publique des événements avec filtres (catégorie, période, format, tarif, places disponibles)
- Page détail : inscription (gratuite ou payante avec simulation de paiement et commission de 10 % prélevée pour la plateforme), affichage "complet" une fois les places épuisées, fil de discussion public
- Modification d'un événement par son créateur ou un admin
- Dashboard : mes inscriptions (en cours/passées, avec possibilité de "liker" un organisateur), mes événements organisés, revenus générés et statistiques
- Administration : gestion des catégories, gestion des statuts des membres

## Ce qui est simulé (pas d'endpoint fourni)

Trois fonctionnalités demandées par le TP n'ont pas d'endpoint documenté dans l'API fournie. Elles sont implémentées **côté client uniquement**, pour respecter l'intégralité du cahier des charges visuellement, en attendant un éventuel retour du formateur :

- **Formulaire de contact** (`/contact`) : le message n'est pas réellement envoyé.
- **Modération d'un message du forum d'événement** : signalement par l'organisateur puis validation/rejet par un admin. L'état de modération est local au composant et ne survit pas à un rechargement de page.
- **Demande de retrait des revenus générés** (dashboard organisateur) : bouton fonctionnel mais sans appel réseau réel.

Chacun de ces trois endroits est clairement commenté dans le code source à cet effet.

## Comptes de démonstration

Ces comptes sont des comptes de test dédiés (pas de données personnelles réelles), fournis pour pouvoir explorer l'application sans créer de compte :

| Rôle | Identifiant | Mot de passe |
| --- | --- | --- |
| Admin | `evtest01` | `Password123` |
| Organisateur (premium) | `evtest02` | `Password123` |
| Membre (premium) | `marie.caron` | `Password123` |

## Installation et lancement

```bash
npm install
cp .env.example .env   # puis renseigner VITE_API_URL et VITE_PROJECT_KEY
npm run dev
```

Autres commandes utiles :

```bash
npm run build     # build de production (dossier dist/)
npm run preview   # prévisualiser le build
npm run lint      # Oxlint
```

## Tests

Tests unitaires (Vitest + React Testing Library) : fonctions utilitaires pures (validation d'événement, formatage de dates, rôles), reducers Redux (auth, événements, catégories, admin, contacts, messages, compétences, paiements), et formulaires clés (connexion, inscription, contact, création d'événement).

```bash
npm test          # lance la suite une fois
npx vitest        # mode watch (relance à chaque sauvegarde)
```

## Structure du projet

```
src/
├─ app/store.js          # configuration du store Redux
├─ features/<domaine>/   # un slice Redux par domaine (auth, events, categories, admin, contacts, messages, skills, payments)
├─ pages/                # une page par route, y compris pages/admin/
├─ components/           # composants réutilisables (layout, events, categories, Avatar, Modal...)
├─ routes/                # Router.jsx + garde-routes (ProtectedRoute, PremiumRoute, AdminRoute)
├─ services/api.js        # wrapper fetch (en-têtes, gestion des erreurs, extraction des listes)
├─ utils/                 # validation, formatage de dates, helpers (rôles, champs d'événement)
└─ hooks/                 # hooks partagés (toast, titre de document, recherche de table...)
```

## Déploiement

Le projet est déployé sur **Vercel**, connecté à ce dépôt GitHub (build automatique à chaque push sur `main`).

Deux variables d'environnement doivent être configurées dans les paramètres du projet Vercel (elles ne sont jamais commitées, voir `.env.example`) :
- `VITE_API_URL`
- `VITE_PROJECT_KEY`

Le fichier `vercel.json` gère la réécriture des routes pour que l'application (SPA React Router) fonctionne correctement sur un rechargement ou un lien direct vers une route interne (ex. `/events/19`).
