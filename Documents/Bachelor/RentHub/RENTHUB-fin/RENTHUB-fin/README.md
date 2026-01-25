# 🏠 RentHub - Plateforme de Location P2P

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js](https://img.shields.io/badge/node.js-18%2B-green.svg)
![React](https://img.shields.io/badge/react-18%2B-blue.svg)
![MongoDB](https://img.shields.io/badge/mongodb-6.0%2B-green.svg)

> **RentHub** est une plateforme innovante de location de biens et services entre particuliers, permettant aux utilisateurs de louer des objets, véhicules, logements ou services directement entre eux.

## 🎯 Concept

RentHub facilite la mise en relation entre des propriétaires (loueurs) et des locataires pour des locations de courte durée, avec des fonctionnalités avancées de gestion, analytics et sécurité.

### 💡 Value Proposition
- **Pour les loueurs** : Monétiser leurs biens inutilisés
- **Pour les locataires** : Accéder à des biens/services à coût réduit  
- **Pour la plateforme** : Commission sur chaque transaction réussie

## 🚀 Démonstration

### Fonctionnalités Principales
- 🏠 **Gestion des annonces** : Création, modification, suppression
- 📅 **Réservations intelligentes** : Validation automatique ou manuelle
- ⭐ **Système de reviews** : Notation et commentaires avec modération
- 💰 **Gestion financière** : Factures, codes promo, commissions
- 📊 **Analytics avancés** : Heatmap géographique, rapports CSV
- 🔐 **Authentification sécurisée** : JWT avec rôles (admin/loueur/locataire)

### Interface Administrateur
- Dashboard analytics avec statistiques en temps réel
- Heatmap interactive des zones géographiques
- Gestion financière complète avec facturation
- Modération des contenus et utilisateurs

## 🏗️ Architecture Technique

### Frontend (React + TypeScript)
```
frontend/
├── src/
│   ├── components/          # Composants réutilisables
│   │   ├── ui/             # Composants shadcn/ui
│   │   └── layout/         # Header, Footer, Navigation
│   ├── pages/              # Pages principales
│   ├── contexts/           # Contextes React
│   ├── api/               # Client API
│   └── hooks/             # Hooks personnalisés
├── package.json
└── vite.config.ts
```

**Technologies :**
- React 18 + TypeScript
- Vite (build tool)
- TailwindCSS + shadcn/ui
- React Router DOM
- React Hook Form + Zod
- Lucide React (icons)

### Backend (Node.js + Express + MongoDB)
```
backend/
├── controllers/        # Logique métier
├── models/            # Modèles Mongoose
├── routes/            # Routes API
├── middleware/        # Authentification, validation
├── utils/             # Utilitaires JWT
└── server.js          # Point d'entrée
```

**Technologies :**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs (password hashing)
- CORS + dotenv

## 📋 Prérequis

- Node.js 18+
- MongoDB 6.0+
- npm ou yarn

## 🛠️ Installation

### 1. Cloner le repository
```bash
git clone https://github.com/SalmaHaddoute/RENTHUB.git
cd RENTHUB
```

### 2. Backend Setup
```bash
cd backend
npm install
```

### 3. Frontend Setup  
```bash
cd frontend
npm install
```

### 4. Configuration
Créer un fichier `.env` dans le dossier `backend`:
```env
MONGODB_URI=mongodb://localhost:27017/renthub
JWT_SECRET=your-secret-key
JWT_EXPIRE=24h
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## 🚀 Lancement

### Démarrer le Backend
```bash
cd backend
npm run dev
```
Le backend sera disponible sur `http://localhost:5000`

### Démarrer le Frontend
```bash
cd frontend  
npm run dev
```
Le frontend sera disponible sur `http://localhost:8084`

## 👥 Utilisateurs et Rôles

### 🔧 Administrateur
- Dashboard analytics complet
- Gestion des utilisateurs et réservations
- Modération des reviews et annonces
- Gestion financière (factures, commissions)
- Heatmap géographique interactive

### 🏠 Loueur (Owner)
- Gestion des annonces
- Validation des réservations
- Statistiques personnelles
- Contrats digitaux
- Assurance location

### 🧑 Locataire (Renter)
- Recherche et filtrage d'annonces
- Réservations et historique
- Reviews et notations
- Favoris
- Recherche vocale et géolocalisée

## 📊 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Profil utilisateur

### Annonces
- `GET /api/listings` - Lister les annonces
- `POST /api/listings` - Créer une annonce
- `GET /api/listings/:id` - Détails d'une annonce
- `PUT /api/listings/:id` - Modifier une annonce
- `DELETE /api/listings/:id` - Supprimer une annonce

### Réservations
- `GET /api/reservations` - Lister les réservations
- `POST /api/reservations` - Créer une réservation
- `PUT /api/reservations/:id` - Mettre à jour statut

### Analytics (Admin)
- `GET /api/analytics/commissions` - Statistiques commissions
- `GET /api/analytics/heatmap` - Données heatmap
- `GET /api/analytics/reports` - Export rapports CSV

## 🗄️ Base de Données

### Modèles Principaux
- **User** : Utilisateurs avec rôles (admin/loueur/locataire)
- **Listing** : Annonces de location
- **Reservation** : Réservations avec statuts
- **Review** : Reviews et notations
- **Invoice** : Factures et commissions
- **PromoCode** : Codes promotionnels

## 🔒 Sécurité

- **JWT Authentication** : Tokens sécurisés avec expiration 24h
- **Password Hashing** : bcryptjs pour les mots de passe
- **CORS Configuration** : Restrictions d'accès
- **Input Validation** : Protection contre XSS et injections
- **Role-based Access** : Permissions par rôle

## 📱 Fonctionnalités Avancées

### Recherche
- Recherche vocale intégrée
- Recherche géolocalisée "Near me now"
- Filtres avancés (prix, catégorie, disponibilité)

### Analytics
- Heatmap interactive des zones géographiques
- Statistiques en temps réel
- Export CSV des rapports
- Tableaux de bord personnalisés

### Finance
- Gestion des factures
- Codes promotionnels
- Calcul automatique des commissions (10%)
- Rapports financiers détaillés

## 🧪 Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests  
cd frontend
npm test
```

## 📦 Déploiement

### Production Build
```bash
# Frontend
cd frontend
npm run build

# Backend
cd backend
npm start
```

### Docker (Optionnel)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🤝 Contribution

1. Fork le repository
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📝 Mises à Jour Récentes

### ✨ Version 2.0 (Janvier 2026)
- **Corrections API** : Authentification et endpoints JWT
- **Gestion financière** : Factures et codes promotionnels
- **Analytics avancés** : Heatmap géographique interactive
- **Interface moderne** : UI/UX améliorée avec shadcn/ui
- **Export de données** : Rapports CSV financiers

## 🔮 Roadmap

### Fonctionnalités Futures
- 💳 Paiement en ligne (Stripe/PayPal)
- 💬 Messagerie intégrée
- 📱 Application mobile iOS/Android
- 🔔 Notifications push
- 🌐 API publique pour partenaires
- 📊 Analytics encore plus avancés

### Améliorations Techniques
- 🏗️ Architecture microservices
- ⚡ Cache Redis pour performance
- 🌍 CDN pour images et assets
- 📈 Monitoring et alertes

## 📞 Support

- **Documentation** : `/api/docs` (Swagger)
- **Issues** : [GitHub Issues](https://github.com/SalmaHaddoute/RENTHUB/issues)
- **Email** : support@renthub.com

## 📄 Licence

Ce projet est sous licence MIT - voir le fichier [LICENSE](LICENSE) pour détails.

## 👨‍💻 Auteur

**Salma Haddoute**
- GitHub: [@SalmaHaddoute](https://github.com/SalmaHaddoute)
- Projet: [RENTHUB](https://github.com/SalmaHaddoute/RENTHUB)

---

⭐ Si ce projet vous plaît, n'hésitez pas à laisser une étoile !

*Document mis à jour le 25 janvier 2026*
