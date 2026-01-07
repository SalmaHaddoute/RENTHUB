# Guide de Configuration Studio 3T pour RentHub

## Étapes de Configuration

### 1. Connexion à MongoDB
- Ouvrez Studio 3T
- Cliquez sur "Connect" → "New Connection"
- Nom: `RentHub Test`
- Host: `localhost`
- Port: `27017`
- Database: `renthubtest`
- Cliquez sur "Connect"

### 2. Exécution du Script d'Initialisation
```javascript
// Copiez-collez ce script dans l'onglet "Shell" de Studio 3T
// Ou exécutez: node database_setup.js
```

### 3. Collections Créées (9 au total)

#### Collections Principales
- **users** - Utilisateurs (locataires, loueurs, admin)
- **listings** - Annonces de location
- **reservations** - Réservations

#### Collections Supplémentaires
- **reviews** - Avis et évaluations
- **messages** - Messagerie entre utilisateurs
- **favorites** - Favoris des utilisateurs
- **categories** - Catégories d'annonces
- **notifications** - Notifications système
- **payments** - Historique des paiements

### 4. Indexes Créés Automatiquement
- `users.email` (unique)
- `listings.owner`, `listings.location`, `listings.category`, `listings.price`
- `reservations.listing`, `reservations.renter`, `reservations.owner`, `reservations.status`
- Et bien d'autres pour optimiser les performances

### 5. Données Initiales
- **Admin**: admin@renthub.com / admin123
- **8 catégories** par défaut (Véhicules, Équipement, Électronique, etc.)

## Utilisation Quotidienne

### Requêtes Utiles
```javascript
// Voir tous les utilisateurs
db.users.find().pretty()

// Voir les annonces publiées
db.listings.find({status: "published"}).pretty()

// Voir les réservations en attente
db.reservations.find({status: "pending"}).pretty()

// Statistiques
db.users.countDocuments()
db.listings.countDocuments()
db.reservations.countDocuments()
```

### Mises à Jour Rapides
```javascript
// Approuver une réservation
db.reservations.updateOne(
  {_id: ObjectId("...")}, 
  {$set: {status: "approved"}}
)

// Mettre une annonce en unavailable
db.listings.updateOne(
  {_id: ObjectId("...")}, 
  {$set: {status: "unavailable"}}
)
```

## Configuration Backend

### Mise à jour de .env
```env
MONGO_URI=mongodb://localhost:27017/renthubtest
JWT_SECRET=votre_secret_jwt
NODE_ENV=development
PORT=5000
```

### Installation Dépendances
```bash
cd backend
npm install mongoose bcryptjs jsonwebtoken cors dotenv express
```

## Vérification du Fonctionnement

1. **Test de connexion**: `node database_setup.js`
2. **Vérification collections**: 9 collections visibles dans Studio 3T
3. **Test admin**: Connexion avec admin@renthub.com / admin123
4. **Frontend**: Démarrer `npm run dev` dans le dossier frontend

Votre base de données est maintenant complète et prête!
