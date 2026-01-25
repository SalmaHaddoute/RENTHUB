# Documentation RentHub

## 📋 Table des matières

1. [Concept de l'application](#concept-de-lapplication)
2. [Architecture technique](#architecture-technique)
3. [Types d'utilisateurs et rôles](#types-dutilisateurs-et-rôles)
4. [Fonctionnalités par rôle](#fonctionnalités-par-rôle)
5. [Workflow utilisateur](#workflow-utilisateur)
6. [Modèles de données](#modèles-de-données)
7. [API Endpoints](#api-endpoints)
8. [Sécurité et authentification](#sécurité-et-authentification)

---

## 🎯 Concept de l'application

RentHub est une plateforme de location de biens et services entre particuliers. L'application permet aux utilisateurs de louer des objets, des véhicules, des logements ou des services directement entre eux.

### 🏠 **Objectif principal**
Faciliter la mise en relation entre des propriétaires (loueurs) et des locataires pour des locations de courte durée.

### 💡 **Value proposition**
- **Pour les loueurs** : Monétiser leurs biens inutilisés
- **Pour les locataires** : Accéder à des biens/services à coût réduit
- **Pour la plateforme** : Commission sur chaque transaction réussie

---

## 🏗️ Architecture technique

### **Frontend (React + TypeScript)**
```
src/
├── components/          # Composants réutilisables
│   ├── ui/             # Composants UI (shadcn/ui)
│   ├── layout/         # Header, Footer, Navigation
│   └── home/           # Composants page d'accueil
├── pages/              # Pages principales
│   ├── Index.tsx       # Page d'accueil
│   ├── Profile.tsx     # Profil utilisateur
│   ├── AdminDashboard.tsx # Dashboard admin
│   ├── LoueurDashboard.tsx # Dashboard loueur
│   └── LocationManagement.tsx # Gestion locations
├── contexts/           # Contextes React
│   ├── AuthContext.tsx # Authentification
│   └── ReservationContext.tsx # Réservations
├── api/               # Client API
└── hooks/             # Hooks personnalisés
```

### **Backend (Node.js + Express + MongoDB)**
```
backend/
├── controllers/        # Logique métier
├── models/            # Modèles Mongoose
├── routes/            # Routes API
├── middleware/        # Middleware (auth, validation)
└── utils/             # Utilitaires (JWT, etc.)
```

---

## 👥 Types d'utilisateurs et rôles

### 🔧 **1. Administrateur (Admin)**
- **Rôle** : `admin`
- **Objectif** : Gérer la plateforme et modérer le contenu
- **Permissions** : Accès total à toutes les fonctionnalités

### 🏠 **2. Loueur (Owner/Lessor)**
- **Rôle** : `loueur`
- **Objectif** : Mettre en location ses biens/services
- **Permissions** : Gérer ses annonces et réservations

### 🧑 **3. Locataire (Renter/User)**
- **Rôle** : `locataire`
- **Objectif** : Louer des biens/services
- **Permissions** : Réserver et laisser des reviews

---

## 🎯 Fonctionnalités par rôle

### 🔧 **Administrateur**

#### 📊 **Dashboard Analytics**
- **Statistiques globales** : Utilisateurs, réservations, revenus
- **Graphiques** : Évolution temporelle, répartition par statut
- **Métriques clés** : Taux de conversion, revenu moyen, durée moyenne

#### 📝 **Gestion des réservations**
- **Validation** : Approuver/rejeter les demandes de réservation
- **Supervision** : Voir toutes les réservations de la plateforme
- **Actions** : Modifier les statuts, voir les détails

#### ⭐ **Modération des reviews**
- **Validation** : Approuver/rejeter les reviews
- **Modération** : Supprimer les reviews inappropriées
- **Réponses** : Répondre aux reviews au nom des propriétaires

#### 🏠 **Gestion des annonces**
- **Supervision** : Voir toutes les annonces de la plateforme
- **Modération** : Supprimer les annonces non conformes
- **Édition** : Modifier les annonces si nécessaire

#### 👥 **Gestion des utilisateurs**
- **Supervision** : Voir tous les utilisateurs inscrits
- **Modération** : Suspendre/bannir les utilisateurs
- **Rôles** : Modifier les rôles des utilisateurs

#### 🗺️ **Analytics avancés**
- **Heatmap d'utilisation** : Zones géographiques les plus actives avec carte interactive
- **Rapports automatisés** : Export CSV/Excel hebdomadaire/mensuel
- **Commissions dues** : Calcul automatique des revenus plateforme
- **Statistiques en temps réel** : Données récupérées depuis la base de données

#### 💰 **Gestion financière complète**
- **Facturation** : Création et gestion des factures avec interface complète
- **Codes promotionnels** : Création, gestion et suppression des coupons
- **Système de commissions** : Calcul automatique (10% des revenus)
- **Rapports financiers** : Export CSV des données financières
- **Tableau de bord** : Vue d'ensemble des revenus et commissions

---

### 🏠 **Loueur**

#### 📊 **Dashboard Personnel**
- **Statistiques** : Nombre d'annonces, réservations, revenus
- **Vue d'ensemble** : Réservations en attente, actives, terminées
- **Performance** : Taux d'occupation, revenus mensuels

#### 🏠 **Gestion des annonces**
- **Création** : Publier de nouvelles annonces
- **Édition** : Modifier prix, description, photos
- **Suppression** : Retirer une annonce
- **Statistiques** : Vues, demandes, réservations par annonce

#### 📅 **Gestion des réservations**
- **Validation** : Approuver/rejeter les demandes (si activé)
- **Confirmation** : Confirmer les réservations approuvées
- **Terminaison** : Marquer les locations comme terminées/retournées
- **Communication** : Accès aux coordonnées des locataires

#### 📍 **Gestion des locations** *(Page dédiée)*
- **Filtrage** : Par statut, période, recherche
- **Actions rapides** : Voir l'annonce, marquer comme retournée
- **Statistiques** : Total, actives, en attente, terminées
- **Export** : Télécharger les données de réservations

#### 💬 **Gestion des reviews**
- **Notification** : Alertes quand un locataire laisse une review
- **Réponse** : Répondre aux reviews publiques
- **Signalement** : Signaler les reviews abusives

#### 📄 **Services avancés**
- **Contrat digital** : Signature électronique intégrée
- **Assurance location** : Option d'assurance intégrée
- **Analyse de performance** : Comparaison avec la concurrence

---

### 🧑 **Locataire**

#### 🔍 **Recherche et découverte**
- **Recherche** : Par type, localisation, prix, dates
- **Filtres** : Prix, disponibilité, catégorie, notation
- **Favoris** : Sauvegarder les annonces intéressantes

#### 📅 **Réservations**
- **Demande** : Faire une demande de réservation
- **Suivi** : Voir le statut de ses réservations
- **Historique** : Voir les réservations passées
- **Annulation** : Annuler les réservations en attente

#### ⭐ **Reviews et notation**
- **Notation** : Laisser une note (1-5 étoiles)
- **Commentaire** : Écrire un commentaire détaillé
- **Photos** : Ajouter des photos (optionnel)
- **Historique** : Voir ses reviews passées

#### 👤 **Profil personnel**
- **Informations** : Gérer nom, email, téléphone
- **Photo** : Mettre à jour sa photo de profil
- **Vérification** : Statut de vérification du compte

#### 🎯 **Fonctionnalités avancées**
- **Recherche vocale** : Recherche par commande vocale
- **Recherche géolocalisée** : "Near me now" avec GPS
- **Assurance intégrée** : Option d'assurance courte durée
- **Programme fidélité** : Points à chaque réservation
- **Partage social** : Partager ses locations sur réseaux sociaux

---

## 🔄 Workflow utilisateur

### 📝 **Inscription et connexion**
1. **Inscription** : Email, mot de passe, rôle (loueur/locataire)
2. **Vérification** : Email de confirmation
3. **Profil** : Compléter les informations personnelles
4. **Connexion** : Accès au dashboard selon le rôle

### 🏠 **Processus de location (Loueur)**
1. **Création annonce** : Photos, description, prix, disponibilité
2. **Publication** : Validation automatique ou par admin
3. **Demande reçue** : Notification de réservation
4. **Validation** : Approuver/rejeter la demande
5. **Location** : Communication avec le locataire
6. **Terminaison** : Marquer comme retournée

### 🧑 **Processus de réservation (Locataire)**
1. **Recherche** : Trouver une annonce intéressante
2. **Consultation** : Voir détails, photos, reviews
3. **Réservation** : Choisir dates et faire demande
4. **Attente** : Validation par le loueur/admin
5. **Paiement** : Confirmer et payer (si activé)
6. **Utilisation** : Profiter de la location
7. **Review** : Laisser une note et commentaire

---

## 📊 Modèles de données

### **User (Utilisateur)**
```typescript
interface User {
  id: string;              // ID unique
  email: string;           // Email (unique)
  firstName: string;       // Prénom
  lastName: string;        // Nom
  phone?: string;          // Téléphone (optionnel)
  role: 'admin' | 'loueur' | 'locataire';
  avatar?: string;         // URL photo de profil
  createdAt: Date;         // Date de création
  updatedAt: Date;         // Date de mise à jour
}
```

### **Listing (Annonce)**
```typescript
interface Listing {
  _id: string;             // ID MongoDB
  title: string;           // Titre de l'annonce
  description: string;     // Description détaillée
  price: number;           // Prix par jour
  images: string[];        // URLs des photos
  location: string;        // Localisation
  category: string;        // Catégorie
  owner: User;             // Propriétaire (référence)
  status: 'active' | 'inactive' | 'pending';
  createdAt: Date;
  updatedAt: Date;
}
```

### **Reservation (Réservation)**
```typescript
interface Reservation {
  _id: string;
  listing: Listing;        // Annonce concernée
  renter: User;           // Locataire
  owner: User;            // Propriétaire
  startDate: Date;         // Date de début
  endDate: Date;          // Date de fin
  totalPrice: number;      // Prix total
  totalDays: number;       // Nombre de jours
  status: 'pending' | 'approved' | 'rejected' | 'confirmed' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'refunded';
  createdAt: Date;
}
```

### **Review (Review/Avis)**
```typescript
interface Review {
  _id: string;
  user: User;              // Auteur de la review
  listing?: Listing;       // Annonce concernée (optionnel)
  rating: number;          // Note (1-5)
  title: string;           // Titre de la review
  comment: string;         // Commentaire
  serviceType: 'location' | 'service' | 'plateforme' | 'autre';
  status: 'pending' | 'approved' | 'rejected' | 'reported';
  reply?: {                // Réponse du propriétaire
    text: string;
    author: User;
    createdAt: Date;
  };
  createdAt: Date;
}
```

### **Invoice (Facture)**
```typescript
interface Invoice {
  _id: string;
  invoiceNumber: string;   // Numéro de facture unique
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
  type: 'commission' | 'subscription' | 'penalty' | 'refund';
  amount: number;          // Montant HT
  totalAmount: number;     // Montant TTC
  status: 'paid' | 'pending' | 'overdue';
  dueDate: Date;           // Date d'échéance
  createdAt: Date;
}
```

### **PromoCode (Code Promotionnel)**
```typescript
interface PromoCode {
  _id: string;
  code: string;            // Code unique (ex: PROMO2024)
  description: string;     // Description du code
  discountType: 'percentage' | 'fixed';
  discountValue: number;   // Valeur de la réduction
  minAmount: number;       // Montant minimum d'achat
  usageLimit: number;      // Limite d'utilisation totale
  usageCount: number;      // Nombre d'utilisations actuel
  validFrom: Date;         // Date de début de validité
  validUntil: Date;        // Date de fin de validité
  isActive: boolean;       // Statut actif/inactif
  createdAt: Date;
}
```

---

## 🔌 API Endpoints

### **Authentification**
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Profil utilisateur
- `PUT /api/auth/profile` - Mise à jour profil

### **Annonces**
- `GET /api/listings` - Lister les annonces
- `POST /api/listings` - Créer une annonce
- `GET /api/listings/:id` - Détails d'une annonce
- `PUT /api/listings/:id` - Modifier une annonce
- `DELETE /api/listings/:id` - Supprimer une annonce

### **Réservations**
- `GET /api/reservations` - Lister les réservations (selon rôle)
- `POST /api/reservations` - Créer une réservation
- `GET /api/reservations/:id` - Détails d'une réservation
- `PUT /api/reservations/:id` - Mettre à jour statut
- `DELETE /api/reservations/:id` - Annuler une réservation

### **Reviews**
- `GET /api/reviews` - Lister les reviews
- `POST /api/reviews` - Créer une review
- `PUT /api/reviews/:id/approve` - Approuver une review
- `PUT /api/reviews/:id/reject` - Rejeter une review
- `DELETE /api/reviews/:id` - Supprimer une review

### **Utilisateurs (Admin)**
- `GET /api/users` - Lister tous les utilisateurs
- `PUT /api/users/:id` - Modifier un utilisateur
- `DELETE /api/users/:id` - Supprimer un utilisateur

### **Analytics (Admin)**
- `GET /api/analytics/commissions` - Statistiques des commissions
- `GET /api/analytics/heatmap` - Données pour heatmap géographique
- `GET /api/analytics/regions` - Statistiques par région
- `GET /api/analytics/reports?type=weekly|monthly&format=csv` - Export rapports

### **Finances (Admin)**
- `GET /api/invoices` - Lister les factures
- `POST /api/invoices` - Créer une facture
- `POST /api/invoices/generate-commissions` - Générer factures de commissions
- `GET /api/promocodes` - Lister les codes promotionnels
- `POST /api/promocodes` - Créer un code promotionnel
- `DELETE /api/promocodes/:id` - Supprimer un code promotionnel

### **Favoris (Utilisateurs)**
- `GET /api/users/favorites` - Lister les favoris de l'utilisateur
- `POST /api/users/favorites` - Ajouter/retirer un favori
- `POST /api/contracts` - Créer un contrat de location

---

## 🔒 Sécurité et authentification

### **JWT Token**
- **Génération** : Token JWT avec userId et rôle
- **Expiration** : 24h par défaut
- **Stockage** : Token stocké dans `localStorage` sous la clé `renthub_user`
- **Récupération** : `JSON.parse(localStorage.getItem('renthub_user'))?.token`

### **Middleware d'authentification**
- **Protection** : Toutes les routes API protégées
- **Validation** : Vérification du token JWT
- **Chargement** : Chargement automatique de l'utilisateur
- **Headers** : `Authorization: Bearer ${token}` requis pour toutes les requêtes API

### **Permissions par rôle**
- **Admin** : Accès à toutes les routes et dashboards
- **Loueur** : Accès à ses annonces, réservations et contrats
- **Locataire** : Accès à ses réservations, reviews et favoris

### **Sécurité des données**
- **Hashage** : Mot de passe hashé avec bcrypt
- **Validation** : Validation des entrées utilisateur
- **Sanitization** : Protection contre XSS et injections
- **HTTPS** : Communication sécurisée entre frontend et backend
- **CORS** : Configuration CORS restrictive

---

## 🚀 Déploiement et environnement

### **Variables d'environnement**
```env
# Database
MONGODB_URI=mongodb://localhost:27017/renthub

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRE=24h

# Server
PORT=5000
NODE_ENV=development

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### **Docker (Optionnel)**
```dockerfile
# Backend
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

---

## � Mises à jour récentes (Janvier 2026)

### **✅ Corrections critiques**
- **Authentification API** : Correction des endpoints et tokens JWT
- **Favoris utilisateurs** : Fonctionnalité complète avec ajout/retrait
- **Gestion des contrats** : Création et téléchargement des contrats PDF
- **Heatmap administrateur** : Carte interactive avec données en temps réel

### **🆕 Nouvelles fonctionnalités**
- **Gestion financière** : Création de factures et codes promotionnels
- **Analytics avancés** : Heatmap géographique avec listings interactifs
- **Interface moderne** : UI/UX améliorée avec shadcn/ui
- **Export de données** : Rapports CSV financiers et analytics

### **🔧 Améliorations techniques**
- **API unifiée** : Utilisation de fetch natif avec authentification JWT
- **Gestion d'erreurs** : Validation des réponses HTTP et fallbacks
- **Performance** : Optimisation des chargements et mise en cache
- **Sécurité** : Headers complets et validation systématique

### **📊 Pages administrateur fonctionnelles**
- `/admin/heatmap` - Carte de chaleur interactive
- `/admin/finances` - Gestion financière complète
- `/admin/finances-simple` - Interface financière simplifiée
- `/admin/heatmap-simple` - Heatmap simplifiée

---

## � Évolutions futures

### **Fonctionnalités prévues**
- **Paiement en ligne** : Intégration Stripe/PayPal
- **Messagerie** : Chat intégré entre loueurs et locataires
- **Notifications** : Email/SMS push notifications
- **Mobile** : Application iOS/Android native
- **Analytics avancés** : Tableaux de bord détaillés
- **API publique** : Pour les partenaires

### **Améliorations techniques**
- **Microservices** : Architecture scalable
- **Cache Redis** : Performance optimisée
- **CDN** : Pour les images et assets
- **Monitoring** : Surveillance et alertes

---

## 📞 Support et contact

### **Documentation technique**
- **API Docs** : `/api/docs` (Swagger)
- **Database Schema** : Diagramme des modèles
- **Frontend Components** : Storybook
- **Admin Dashboards** : Interfaces complètes fonctionnelles

### **Support utilisateur**
- **FAQ** : Questions fréquentes
- **Tutoriels** : Guides vidéo
- **Support** : Email et chat en direct

### **Développement**
- **Frontend** : React + TypeScript + Vite (Port 8084)
- **Backend** : Node.js + Express + MongoDB (Port 5000)
- **Authentification** : JWT avec localStorage
- **UI Framework** : shadcn/ui + TailwindCSS

---

*Document mis à jour le 14 janvier 2026*
*Version 2.0 - Corrections API, fonctionnalités financières et analytics complets*
