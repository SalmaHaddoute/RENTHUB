// Script pour mettre à jour la disponibilité des annonces
const mongoose = require('mongoose');
const Listing = require('./models/Listing');

// Connexion à la base de données
mongoose.connect('mongodb://127.0.0.1:27017/renthubtest', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

const updateAvailability = async () => {
    try {
        console.log('🔄 Mise à jour de la disponibilité des annonces...');
        
        // Mettre à jour toutes les annonces avec maxDays = 30
        const result = await Listing.updateMany(
            { 'availability.maxDays': { $lt: 30 } },
            { $set: { 'availability.maxDays': 30 } }
        );
        
        console.log(`✅ ${result.modifiedCount} annonces mises à jour avec maxDays = 30`);
        
        // Vérification
        const listings = await Listing.find({});
        console.log('\n📋 Disponibilité après mise à jour:');
        listings.forEach(listing => {
            console.log(`- ${listing.title}: minDays=${listing.availability?.minDays || 'undefined'}, maxDays=${listing.availability?.maxDays || 'undefined'}`);
        });
        
    } catch (error) {
        console.error('❌ Erreur lors de la mise à jour:', error.message);
    } finally {
        mongoose.connection.close();
    }
};

updateAvailability();
