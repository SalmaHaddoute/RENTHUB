// Script complet pour la configuration de la base de données RentHub
// Executez ce script dans Studio 3T ou via Node.js

const mongoose = require('mongoose');

// Connexion à MongoDB
mongoose.connect('mongodb://localhost:27017/renthubtest', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

// Schéma Users
const userSchema = new mongoose.Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['locataire', 'loueur', 'admin'], default: 'locataire' },
    phoneNumber: { type: String },
    avatar: { type: String, default: '' },
    isAdmin: { type: Boolean, required: true, default: false },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    verified: { type: Boolean, default: false },
    memberSince: { type: Date, default: Date.now },
    responseTime: { type: String, default: "N/A" },
}, { timestamps: true });

// Schéma Listings (Annonces)
const listingSchema = new mongoose.Schema({
    owner: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true, default: 0 },
    deposit: { type: Number, required: true, default: 0 },
    location: { type: String, required: true },
    address: { type: String },
    images: [{ type: String }],
    features: [{ type: String }],
    rules: [{ type: String }],
    availability: {
        minDays: { type: Number, default: 1 },
        maxDays: { type: Number, default: 30 }
    },
    options: {
        delivery: { type: Boolean, default: false },
        insurance: { type: Boolean, default: false },
        instantBooking: { type: Boolean, default: false }
    },
    status: { type: String, enum: ['published', 'draft', 'unavailable', 'rented'], default: 'published' },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
}, { timestamps: true });

// Schéma Reservations
const reservationSchema = new mongoose.Schema({
    listing: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Listing' },
    renter: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    owner: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    totalPrice: { type: Number, required: true },
    totalDays: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected', 'completed', 'cancelled'], default: 'pending' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
}, { timestamps: true });

// Schéma Reviews (Avis)
const reviewSchema = new mongoose.Schema({
    listing: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Listing' },
    reviewer: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    reviewee: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    reservation: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Reservation' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
    response: { type: String },
    responseDate: { type: Date },
}, { timestamps: true });

// Schéma Messages
const messageSchema = new mongoose.Schema({
    sender: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    receiver: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing' },
    reservation: { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation' },
    content: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    messageType: { type: String, enum: ['text', 'system', 'reservation_update'], default: 'text' },
}, { timestamps: true });

// Schéma Favorites (Favoris)
const favoriteSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    listing: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Listing' },
}, { timestamps: true });

// Schéma Categories
const categorySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    description: { type: String },
    icon: { type: String },
    parentCategory: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
}, { timestamps: true });

// Schéma Notifications
const notificationSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['reservation', 'message', 'review', 'system'], required: true },
    relatedId: { type: mongoose.Schema.Types.ObjectId },
    isRead: { type: Boolean, default: false },
    actionUrl: { type: String },
}, { timestamps: true });

// Schéma Payments (Paiements)
const paymentSchema = new mongoose.Schema({
    reservation: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Reservation' },
    payer: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    payee: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['cash', 'card', 'transfer'], default: 'cash' },
    status: { type: String, enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending' },
    paymentDate: { type: Date },
    transactionId: { type: String },
    notes: { type: String },
}, { timestamps: true });

// Création des modèles
const User = mongoose.model('User', userSchema);
const Listing = mongoose.model('Listing', listingSchema);
const Reservation = mongoose.model('Reservation', reservationSchema);
const Review = mongoose.model('Review', reviewSchema);
const Message = mongoose.model('Message', messageSchema);
const Favorite = mongoose.model('Favorite', favoriteSchema);
const Category = mongoose.model('Category', categorySchema);
const Notification = mongoose.model('Notification', notificationSchema);
const Payment = mongoose.model('Payment', paymentSchema);

// Script d'initialisation des données
async function initializeDatabase() {
    try {
        console.log('Initialisation de la base de données RentHub...');

        // Création des indexes
        await User.collection.createIndex({ email: 1 }, { unique: true });
        await Listing.collection.createIndex({ owner: 1 });
        await Listing.collection.createIndex({ location: 1 });
        await Listing.collection.createIndex({ category: 1 });
        await Listing.collection.createIndex({ price: 1 });
        await Reservation.collection.createIndex({ listing: 1 });
        await Reservation.collection.createIndex({ renter: 1 });
        await Reservation.collection.createIndex({ owner: 1 });
        await Reservation.collection.createIndex({ status: 1 });
        await Review.collection.createIndex({ listing: 1 });
        await Review.collection.createIndex({ reviewer: 1 });
        await Review.collection.createIndex({ reviewee: 1 });
        await Message.collection.createIndex({ sender: 1, receiver: 1 });
        await Message.collection.createIndex({ createdAt: -1 });
        await Favorite.collection.createIndex({ user: 1, listing: 1 }, { unique: true });
        await Category.collection.createIndex({ name: 1 }, { unique: true });
        await Notification.collection.createIndex({ user: 1 });
        await Notification.collection.createIndex({ isRead: 1 });
        await Payment.collection.createIndex({ reservation: 1 });

        // Création des catégories par défaut
        const defaultCategories = [
            { name: 'Véhicules', description: 'Voitures, motos, vélos...', icon: 'car' },
            { name: 'Équipement de maison', description: 'Outils, électroménager...', icon: 'home' },
            { name: 'Électronique', description: 'Ordinateurs, appareils photo...', icon: 'computer' },
            { name: 'Événements', description: 'Matériel pour fêtes, weddings...', icon: 'calendar' },
            { name: 'Sports et Loisirs', description: 'Équipements sportifs, jeux...', icon: 'sport' },
            { name: 'Vêtements et Accessoires', description: 'Costumes, accessoires...', icon: 'shirt' },
            { name: 'Outillage', description: 'Outils de bricolage...', icon: 'tool' },
            { name: 'Autres', description: 'Autres types de locations...', icon: 'other' }
        ];

        for (const category of defaultCategories) {
            await Category.findOneAndUpdate(
                { name: category.name },
                category,
                { upsert: true, new: true }
            );
        }

        // Création de l'admin par défaut
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash('admin123', 10);
        
        await User.findOneAndUpdate(
            { email: 'admin@renthub.com' },
            {
                firstName: 'Admin',
                lastName: 'RentHub',
                email: 'admin@renthub.com',
                password: hashedPassword,
                role: 'admin',
                isAdmin: true,
                verified: true
            },
            { upsert: true, new: true }
        );

        console.log('Base de données initialisée avec succès!');
        console.log('Collections créées: users, listings, reservations, reviews, messages, favorites, categories, notifications, payments');
        console.log('Admin créé: admin@renthub.com / admin123');
        
    } catch (error) {
        console.error('Erreur lors de l\'initialisation:', error);
    } finally {
        mongoose.connection.close();
    }
}

// Exporter les modèles pour utilisation dans l'application
module.exports = {
    User,
    Listing,
    Reservation,
    Review,
    Message,
    Favorite,
    Category,
    Notification,
    Payment,
    initializeDatabase
};

// Exécuter l'initialisation si ce script est lancé directement
if (require.main === module) {
    initializeDatabase();
}
