// Script pour corriger le login admin
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

// Connexion à la base de données
mongoose.connect('mongodb://127.0.0.1:27017/renthubtest', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

const fixAdmin = async () => {
    try {
        console.log('Recherche de l\'utilisateur admin...');
        
        // Supprimer l'admin existant s'il y en a un
        await User.deleteOne({ email: 'admin@renthub.com' });
        console.log('Ancien admin supprimé');
        
        // Créer le nouvel admin SANS hasher le mot de passe (le middleware le fera)
        const admin = new User({
            firstName: 'Admin',
            lastName: 'RentHub',
            email: 'admin@renthub.com',
            password: 'admin123', // Le middleware va le hasher automatiquement
            role: 'admin',
            isAdmin: true,
            verified: true,
            memberSince: new Date(),
        });
        
        await admin.save();
        
        console.log('✅ Admin créé avec succès!');
        console.log('📧 Email: admin@renthub.com');
        console.log('🔑 Mot de passe: admin123');
        console.log('🆔 ID:', admin._id);
        console.log('👤 Rôle:', admin.role);
        
        // Vérification
        const testLogin = await User.findOne({ email: 'admin@renthub.com' });
        const passwordMatch = await testLogin.matchPassword('admin123');
        console.log('🔐 Test de mot de passe:', passwordMatch ? '✅ Validé' : '❌ Échec');
        
    } catch (error) {
        console.error('❌ Erreur:', error.message);
    } finally {
        mongoose.connection.close();
    }
};

fixAdmin();
