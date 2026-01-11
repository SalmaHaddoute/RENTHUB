// Script pour Studio 3T IntelliShell (MongoDB Shell natif)
// Pas besoin de Mongoose - utilise les commandes MongoDB natives

// Switch to renthubtest database
use renthubtest;

// Création des collections et indexes
print("Création des collections et indexes...");

// Collection users
db.createCollection("users");
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ createdAt: -1 });

// Collection listings
db.createCollection("listings");
db.listings.createIndex({ owner: 1 });
db.listings.createIndex({ location: 1 });
db.listings.createIndex({ category: 1 });
db.listings.createIndex({ price: 1 });
db.listings.createIndex({ status: 1 });
db.listings.createIndex({ createdAt: -1 });

// Collection reservations
db.createCollection("reservations");
db.reservations.createIndex({ listing: 1 });
db.reservations.createIndex({ renter: 1 });
db.reservations.createIndex({ owner: 1 });
db.reservations.createIndex({ status: 1 });
db.reservations.createIndex({ startDate: 1 });
db.reservations.createIndex({ createdAt: -1 });

// Collection reviews
db.createCollection("reviews");
db.reviews.createIndex({ listing: 1 });
db.reviews.createIndex({ reviewer: 1 });
db.reviews.createIndex({ reviewee: 1 });
db.reviews.createIndex({ reservation: 1 });
db.reviews.createIndex({ createdAt: -1 });

// Collection messages
db.createCollection("messages");
db.messages.createIndex({ sender: 1, receiver: 1 });
db.messages.createIndex({ createdAt: -1 });
db.messages.createIndex({ isRead: 1 });

// Collection favorites
db.createCollection("favorites");
db.favorites.createIndex({ user: 1, listing: 1 }, { unique: true });
db.favorites.createIndex({ user: 1 });
db.favorites.createIndex({ listing: 1 });

// Collection categories
db.createCollection("categories");
db.categories.createIndex({ name: 1 }, { unique: true });
db.categories.createIndex({ isActive: 1 });
db.categories.createIndex({ sortOrder: 1 });

// Collection notifications
db.createCollection("notifications");
db.notifications.createIndex({ user: 1 });
db.notifications.createIndex({ isRead: 1 });
db.notifications.createIndex({ createdAt: -1 });
db.notifications.createIndex({ type: 1 });

// Collection payments
db.createCollection("payments");
db.payments.createIndex({ reservation: 1 });
db.payments.createIndex({ payer: 1 });
db.payments.createIndex({ payee: 1 });
db.payments.createIndex({ status: 1 });
db.payments.createIndex({ paymentDate: -1 });

print("Collections et indexes créés avec succès!");

// Insertion des catégories par défaut
print("Insertion des catégories par défaut...");
const categories = [
    { name: 'Véhicules', description: 'Voitures, motos, vélos...', icon: 'car', isActive: true, sortOrder: 1 },
    { name: 'Équipement de maison', description: 'Outils, électroménager...', icon: 'home', isActive: true, sortOrder: 2 },
    { name: 'Électronique', description: 'Ordinateurs, appareils photo...', icon: 'computer', isActive: true, sortOrder: 3 },
    { name: 'Événements', description: 'Matériel pour fêtes, weddings...', icon: 'calendar', isActive: true, sortOrder: 4 },
    { name: 'Sports et Loisirs', description: 'Équipements sportifs, jeux...', icon: 'sport', isActive: true, sortOrder: 5 },
    { name: 'Vêtements et Accessoires', description: 'Costumes, accessoires...', icon: 'shirt', isActive: true, sortOrder: 6 },
    { name: 'Outillage', description: 'Outils de bricolage...', icon: 'tool', isActive: true, sortOrder: 7 },
    { name: 'Autres', description: 'Autres types de locations...', icon: 'other', isActive: true, sortOrder: 8 }
];

db.categories.insertMany(categories);

// Création de l'admin par défaut
print("Création de l'utilisateur admin...");
const bcrypt = require('bcryptjs');
const hashedPassword = bcrypt.hashSync('admin123', 10);

db.users.insertOne({
    firstName: 'Admin',
    lastName: 'RentHub',
    email: 'admin@renthub.com',
    password: hashedPassword,
    role: 'admin',
    isAdmin: true,
    verified: true,
    memberSince: new Date(),
    createdAt: new Date(),
    updatedAt: new Date()
});

// Vérification
print("\n=== VÉRIFICATION ===");
print("Collections créées:");
db.listCollections().forEach(col => print("- " + col.name));

print("\nNombre de documents par collection:");
print("users: " + db.users.countDocuments());
print("listings: " + db.listings.countDocuments());
print("reservations: " + db.reservations.countDocuments());
print("reviews: " + db.reviews.countDocuments());
print("messages: " + db.messages.countDocuments());
print("favorites: " + db.favorites.countDocuments());
print("categories: " + db.categories.countDocuments());
print("notifications: " + db.notifications.countDocuments());
print("payments: " + db.payments.countDocuments());

print("\nAdmin créé:");
const admin = db.users.findOne({ email: 'admin@renthub.com' });
print("- Email: " + admin.email);
print("- Rôle: " + admin.role);
print("- ID: " + admin._id);

print("\n=== BASE DE DONNÉES RENTHUBTEST PRÊTE! ===");
print("Connectez-vous avec: admin@renthub.com / admin123");
