// Script pour vérifier les réservations dans la base de données
const mongoose = require('mongoose');
const Reservation = require('./models/Reservation');
const Listing = require('./models/Listing');
const User = require('./models/User');

// Connexion à la base de données
mongoose.connect('mongodb://127.0.0.1:27017/renthubtest', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

const checkReservations = async () => {
    try {
        console.log('🔍 Vérification des réservations dans la base de données...');
        
        const reservations = await Reservation.find({})
            .populate('listing', 'title price images location')
            .populate('renter', 'firstName lastName email phoneNumber')
            .populate('owner', 'firstName lastName email phoneNumber');
        
        console.log(`📊 ${reservations.length} réservation(s) trouvée(s):`);
        console.log('');
        
        reservations.forEach((reservation, index) => {
            console.log(`${index + 1}. ${reservation.listing?.title || 'Annonce sans titre'}`);
            console.log(`   Statut: ${reservation.status}`);
            console.log(`   Locataire: ${reservation.renter?.firstName} ${reservation.renter?.lastName}`);
            console.log(`   Loueur: ${reservation.owner?.firstName} ${reservation.owner.lastName}`);
            console.log(`   Téléphone loueur: ${reservation.owner?.phoneNumber || 'Non renseigné'}`);
            console.log(`   Dates: ${new Date(reservation.startDate).toLocaleDateString('fr-FR')} - ${new Date(reservation.endDate).toLocaleDateString('fr-FR')}`);
            console.log(`   Prix: ${reservation.totalPrice}€ (${reservation.totalDays} jours)`);
            console.log('---');
        });
        
        if (reservations.length === 0) {
            console.log('❌ Aucune réservation trouvée dans la base de données');
            console.log('💡 Créez des réservations avec: node seed_reservations.js');
        } else {
            console.log('✅ Réservations trouvées - La page admin devrait les afficher');
        }
        
    } catch (error) {
        console.error('❌ Erreur lors de la vérification:', error.message);
    } finally {
        mongoose.connection.close();
    }
};

checkReservations();
