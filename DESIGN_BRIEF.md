# Brief de design — CommunityHub

## Contexte

CommunityHub est une plateforme communautaire (TP de fin de cours React) où des membres peuvent :
- devenir **premium** (paiement simulé),
- proposer des **compétences** à un tarif journalier,
- se mettre en **contact** avec d'autres membres (demande → acceptation),
- s'échanger des **messages privés**.

La partie fonctionnelle (React + Redux Toolkit + API réelle) est terminée et testée. Le design actuel (React Bootstrap "brut", cartes génériques) est jugé **trop basique et trop simple** — l'objectif de ce brief est d'obtenir une vraie maquette visuelle, professionnelle et soignée, que je pourrai suivre à la lettre pour refaire l'habillage de chaque page **sans changer le fonctionnement**.

## Ce qu'on attend de la maquette

- Un rendu **"produit SaaS premium"**, pas un site de cours : hiérarchie visuelle forte, rythme et respiration, détails soignés (ombres, dégradés, icônes, micro-interactions), pas juste une grille de cartes Bootstrap par défaut.
- Une **identité de marque** cohérente sur toutes les pages (palette, typographie, style des boutons/cartes/badges, style d'illustration le cas échéant).
- Un site **responsive** (desktop + mobile), avec une proposition claire pour le menu mobile.
- Réalisable en **React + CSS** (pas besoin de limiter à Bootstrap — la maquette peut proposer des mises en page/composants plus riches, je les recoderai).
- Mode sombre : non prioritaire, optionnel si ça enrichit la maquette.

## Ce qui ne va pas dans la version actuelle (à éviter)

- Cartes blanches toutes identiques avec juste une icône + titre + texte, sans hiérarchie.
- Dégradé indigo→violet générique en hero, sans élément graphique/illustration.
- Formulaires "nus" (champ + label), peu de personnalité.
- Aucune texture, aucun détail distinctif — ça ressemble à un starter kit, pas à un produit fini.

## Pages à designer (contenu réel à respecter)

### 1. Navigation (globale, toutes pages)
- Logo "CommunityHub" (actuellement un monogramme "CH" + texte).
- Liens publics : Accueil, Contact.
- Liens connecté : Dashboard, Compétences, Contacts, Messages.
- Si connecté : pseudo de l'utilisateur + bouton Déconnexion. Sinon : Connexion + bouton Inscription.
- Version mobile : menu en panneau latéral (hamburger → slide-in).

### 2. Accueil (`/`)
- Grand hero : accroche + sous-titre + 1-2 boutons d'action (Créer un compte / Se connecter, ou "Accéder à mon dashboard" si connecté).
- 3 points forts présentés visuellement (Compétences, Mise en réseau, Messagerie privée) — chacun avec icône + titre + description courte.

### 3. Connexion (`/login`)
- Carte scindée en deux : un panneau visuel/pitch à gauche (texte d'accroche), le formulaire à droite.
- Champs : identifiant (pseudo **ou** email) + mot de passe.
- Lien vers l'inscription.

### 4. Inscription (`/register`)
- Même esprit "carte scindée" que Login, mais formulaire plus long :
- Prénom, Nom, Pseudo, Email, Mot de passe (+ règles affichées), Date de naissance, Téléphone (optionnel), Adresse, Code postal, Ville, Statut (Membre / Organisateur), Avatar (URL, optionnel).
- Beaucoup de champs → la maquette doit proposer une organisation claire (groupes, colonnes) pour que ça ne soit pas un mur de champs.

### 5. Contact (`/contact`)
- Formulaire simple centré : Nom & prénom, Sujet, Message, bouton d'envoi, message de confirmation après envoi.

### 6. Dashboard (`/dashboard`, connecté)
- **Carte profil** : avatar (image ou initiale), pseudo, email, badge de statut (Membre / Organisateur, ou badge "Premium" distinct si premium), bouton "Modifier mon profil" (ouvre une modale avec tous les champs du profil).
- **Carte "Passez premium"** (si pas encore premium) : accroche courte + bouton vers la page Premium.
- **3 raccourcis** vers Compétences / Contacts / Messages, visuellement "verrouillés" (grisés + icône cadenas) si l'utilisateur n'est pas premium.

### 7. Premium (`/premium`, connecté)
- Deux colonnes : une liste d'avantages premium (compétences, contacts, messagerie) à gauche, une carte de paiement à droite (prix fixe affiché, choix du moyen de paiement : carte/chèque, bouton de paiement).
- Si déjà premium : état "vous êtes déjà premium" avec icône de succès.

### 8. Mes compétences (`/skills`, premium)
- Formulaire d'ajout à gauche (Titre, Description, Prix journalier).
- Liste de mes compétences à droite, sous forme de cartes (titre, description, prix/jour mis en avant).
- Si pas premium : écran "verrouillé" avec icône cadenas, explication, et bouton vers Premium (même composant que les raccourcis du dashboard).

### 9. Mes contacts (`/contacts`, premium)
- Bloc "Demandes reçues" (si il y en a) : liste avec bouton Accepter.
- Colonne "Mes contacts" : liste des contacts acceptés, chacun avec un bouton "Message" qui ouvre un petit champ de saisie + envoi en ligne. En dessous, "Demandes envoyées" en attente.
- Colonne "Ajouter un contact" : barre de recherche + annuaire des autres membres avec bouton Ajouter.

### 10. Mes messages (`/messages`, premium)
- Onglets Reçus / Envoyés.
- Sur Reçus : interrupteur "Non lus uniquement".
- Liste de messages : expéditeur/destinataire, date, contenu, badge "Non lu" si pertinent.

## Composants transverses à designer

- **Boutons** : variante principale (action forte), variante secondaire/outline, variante destructive.
- **Badges** : statut membre/organisateur, badge "Premium" distinctif.
- **Modale de confirmation** (suppression/action destructrice) : icône d'alerte, titre, texte, boutons Annuler/Confirmer.
- **Notifications toast** (bas de l'écran) : succès et erreur.
- **Carte "verrouillé premium"** : icône cadenas, message, bouton vers Premium — réutilisée sur plusieurs pages.
- **Footer** : nom de la marque, courte description, liens, mention de copyright.

## Format de livraison attendu

Une maquette (page web interactive ou export visuel détaillé page par page) couvrant au minimum : Accueil, Login, Register, Dashboard, Premium, Compétences, Contacts, Messages — en version desktop et mobile — avec les styles de composants transverses (boutons, badges, modale, toast) clairement identifiables pour que je puisse les recoder fidèlement.
