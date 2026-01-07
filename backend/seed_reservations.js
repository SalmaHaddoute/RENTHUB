// Script pour insérer des réservations de test
const mongoose = require('mongoose');
const User = require('./models/User');
const Listing = require('./models/Listing');
const Reservation = require('./models/Reservation');

// Connexion à la base de données
mongoose.connect('mongodb://127.0.0.1:27017/renthubtest', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

const seedReservations = async () => {
    try {
        console.log('🔄 Nettoyage des réservations existantes...');
        await Reservation.deleteMany({});
        
        // Récupérer les utilisateurs et annonces
        const locataires = await User.find({ role: 'locataire' });
        const loueurs = await User.find({ role: 'loueur' });
        const listings = await Listing.find({ status: 'published' });
        
        if (locataires.length === 0 || loueurs.length === 0 || listings.length === 0) {
            console.error('❌ Données manquantes. Créez dabord des utilisateurs et des annonces.');
            return;
        }
        
        console.log(`📝 Création de réservations pour ${locataires.length} locataires et ${listings.length} annonces...`);
        
        const sampleReservations = [];
        
        // Créer des réservations variées
        for (let i = 0; i < Math.min(10, locataires.length * listings.length); i++) {
            const locataire = locataires[i % locataires.length];
            const listing = listings[i % listings.length];
            
            // Dates aléatoires dans le futur
            const startDate = new Date();
            startDate.setDate(startDate.getDate() + Math.floor(Math.random() * 30) + 1);
            
            const endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + Math.floor(Math.random() * 7) + 1);
            
            const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
            const totalPrice = totalDays * listing.price;
            
            // Statuts variés
            const statuses = ['pending', 'approved', 'rejected', 'completed'];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            
            sampleReservations.push({
                listing: listing._id,
                renter: locataire._id,
                owner: listing.owner,
                startDate: startDate,
                endDate: endDate,
                totalPrice: totalPrice,
                totalDays: totalDays,
                status: status,
                paymentStatus: status === 'approved' ? 'paid' : 'pending',
                createdAt: new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000))
            });
        }
        
        await Reservation.insertMany(sampleReservations);
        
        console.log('✅ Réservations créées avec succès!');
        console.log(`📊 ${sampleReservations.length} réservations insérées dans la base de données`);
        
        // Vérification
        const count = await Reservation.countDocuments();
        console.log(`📈 Total de réservations dans la base: ${count}`);
        
        // Afficher quelques exemples
        const examples = await Reservation.find()
            .populate('listing', 'title price')
            .populate('renter', 'firstName lastName email')
            .populate('owner', 'firstName lastName email')
            .limit(3);
            
        console.log('\n📋 Exemples de réservations créées:');
        examples.forEach(reservation => {
            console.log(`- ${reservation.listing.title} par ${reservation.renter.firstName} ${reservation.renter.lastName} - ${reservation.status}`);
        });
        
    } catch (error) {
        console.error('❌ Erreur lors de l\'insertion des réservations:', error.message);
    } finally {
        mongoose.connection.close();
    }
};

seedReservations();
