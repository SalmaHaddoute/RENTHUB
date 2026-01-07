// Script pour insérer des annonces de test
const mongoose = require('mongoose');
const User = require('./models/User');
const Listing = require('./models/Listing');

// Connexion à la base de données
mongoose.connect('mongodb://127.0.0.1:27017/renthubtest', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

const sampleListings = [
    {
        title: "Voiture Renault Clio 2020",
        description: "Voiture en excellent état, faible kilométrage, parfaite pour les déplacements urbains et voyages.",
        category: "Véhicules",
        price: 45,
        deposit: 500,
        location: "Paris",
        address: "15 Rue de la Paix, 75002 Paris",
        images: [
            "https://images.unsplash.com/photo-1550355171-5ea1b2b4c5a0?w=800",
            "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800"
        ],
        features: [
            "Climatisation",
            "GPS intégré",
            "Bluetooth",
            "5 places",
            "Boîte automatique"
        ],
        rules: [
            "Permis de conduire requis",
            "Minimum 21 ans",
            "Non-fumeur",
            "Pas d'animaux"
        ],
        availability: {
            minDays: 1,
            maxDays: 30
        },
        options: {
            delivery: true,
            insurance: true,
            instantBooking: false
        },
        status: "published"
    },
    {
        title: "Appareil Photo Canon EOS R5",
        description: "Appareil photo professionnel 45MP, parfait pour la photographie de paysage et portrait.",
        category: "Électronique",
        price: 85,
        deposit: 1000,
        location: "Lyon",
        address: "123 Rue de la République, 69002 Lyon",
        images: [
            "https://images.unsplash.com/photo-1516035068371-29a1b244cc32?w=800",
            "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800"
        ],
        features: [
            "45 mégapixels",
            "4K vidéo",
            "Stabilisation",
            "WiFi intégré",
            "Double slot SD"
        ],
        rules: [
            "Caution obligatoire",
            "Manipulation délicate",
            "Pas en milieu humide"
        ],
        availability: {
            minDays: 1,
            maxDays: 14
        },
        options: {
            delivery: false,
            insurance: true,
            instantBooking: true
        },
        status: "published"
    },
    {
        title: "Vélo Électrique Trek Verve+",
        description: "Vélo électrique confortable, idéal pour les balades et déplacements quotidiens.",
        category: "Véhicules",
        price: 25,
        deposit: 300,
        location: "Marseille",
        address: "45 Avenue du Prado, 13008 Marseille",
        images: [
            "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
            "https://images.unsplash.com/photo-1502744688674-c619d1586c9e?w=800"
        ],
        features: [
            "Autonomie 80km",
            "8 vitesses",
            "Freins à disque",
            "Porte-bagages",
            "Éclairage LED"
        ],
        rules: [
            "Casque obligatoire",
            "Respect du code de la route",
            "Pas de transport en commun"
        ],
        availability: {
            minDays: 1,
            maxDays: 7
        },
        options: {
            delivery: true,
            insurance: false,
            instantBooking: false
        },
        status: "published"
    },
    {
        title: "Perceuse Bosch Professional",
        description: "Perceuse professionnelle puissante, idéale pour les travaux de bricolage et rénovation.",
        category: "Outillage",
        price: 15,
        deposit: 150,
        location: "Toulouse",
        address: "78 Rue d'Alsace, 31000 Toulouse",
        images: [
            "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800",
            "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800"
        ],
        features: [
            "800W",
            "Variateur de vitesse",
            "Mandrin 13mm",
            "2 batteries",
            "Chargeur inclus"
        ],
        rules: [
            "Équipement de sécurité requis",
            "Usage domestique uniquement",
            "Nettoyage obligatoire"
        ],
        availability: {
            minDays: 1,
            maxDays: 5
        },
        options: {
            delivery: false,
            insurance: false,
            instantBooking: true
        },
        status: "published"
    },
    {
        title: "Tente de Camping 4 Personnes",
        description: "Tente familiale spacieuse et résistante, parfaite pour les vacances en plein air.",
        category: "Événements",
        price: 20,
        deposit: 200,
        location: "Bordeaux",
        address: "12 Place de la Bourse, 33000 Bordeaux",
        images: [
            "https://images.unsplash.com/photo-1504280390367-08198e766f24?w=800",
            "https://images.unsplash.com/photo-1523987355523-7b97bab3d514?w=800"
        ],
        features: [
            "4 personnes",
            "Imperméable",
            "Double toit",
            "Facile à monter",
            "Sac de transport"
        ],
        rules: [
            "Séchage complet au retour",
            "Pas d'objets pointus",
            "Respect du matériel"
        ],
        availability: {
            minDays: 2,
            maxDays: 15
        },
        options: {
            delivery: true,
            insurance: true,
            instantBooking: false
        },
        status: "published"
    },
    {
        title: "Matériel de Pâtisserie Complet",
        description: "Kit complet pour pâtisserie : robot, fouets, moules, et accessoires professionnels.",
        category: "Équipement de maison",
        price: 35,
        deposit: 250,
        location: "Nice",
        address: "5 Avenue des Fleurs, 06000 Nice",
        images: [
            "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800",
            "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800"
        ],
        features: [
            "Robot pâtissier",
            "50+ moules",
            "Kit décoration",
            "Livre de recettes",
            "Nettoyage facile"
        ],
        rules: [
            "Lavage obligatoire",
            "Pas au lave-vaisselle",
            "Manipulation soigneuse"
        ],
        availability: {
            minDays: 1,
            maxDays: 7
        },
        options: {
            delivery: false,
            insurance: false,
            instantBooking: true
        },
        status: "published"
    },
    {
        title: "Costume d'Halloween Deluxe",
        description: "Costume de vampire deluxe avec tous les accessoires pour soirée Halloween.",
        category: "Vêtements et Accessoires",
        price: 40,
        deposit: 180,
        location: "Strasbourg",
        address: "22 Place Kléber, 67000 Strasbourg",
        images: [
            "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800",
            "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800"
        ],
        features: [
            "Taille M/L",
            "Qualité premium",
            "Accessoires inclus",
            "Nettoyage inclus",
            "Sac de transport"
        ],
        rules: [
            "Pas de fumeur",
            "Pas de boissons",
            "Retour en état"
        ],
        availability: {
            minDays: 1,
            maxDays: 3
        },
        options: {
            delivery: true,
            insurance: false,
            instantBooking: false
        },
        status: "published"
    },
    {
        title: "Kayak Double Professionnel",
        description: "Kayak double en polyéthylène, stable et sécurisé, idéal pour les balades en mer ou rivière.",
        category: "Sports et Loisirs",
        price: 55,
        deposit: 400,
        location: "Montpellier",
        address: "8 Rue de la Loge, 34000 Montpellier",
        images: [
            "https://images.unsplash.com/photo-1540206395-6880857c32f9?w=800",
            "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800"
        ],
        features: [
            "2 places",
            "Gilets de sauvetage",
            "Pagaies incluses",
            "Stable et sécurisé",
            "Facile à transporter"
        ],
        rules: [
            "Savoir nager obligatoire",
            "Gilet obligatoire",
            "Zones autorisées seulement"
        ],
        availability: {
            minDays: 1,
            maxDays: 7
        },
        options: {
            delivery: true,
            insurance: true,
            instantBooking: false
        },
        status: "published"
    }
];

const seedListings = async () => {
    try {
        console.log('🔄 Nettoyage des annonces existantes...');
        await Listing.deleteMany({});
        
        // Récupérer un utilisateur loueur
        const loueur = await User.findOne({ role: 'loueur' });
        if (!loueur) {
            console.error('❌ Aucun utilisateur loueur trouvé. Créez dabord un compte loueur.');
            return;
        }
        
        console.log(`📝 Insertion de ${sampleListings.length} annonces pour l'utilisateur ${loueur.email}...`);
        
        // Ajouter l'owner à chaque annonce
        const listingsWithOwner = sampleListings.map(listing => ({
            ...listing,
            owner: loueur._id
        }));
        
        await Listing.insertMany(listingsWithOwner);
        
        console.log('✅ Annonces créées avec succès!');
        console.log(`📊 ${sampleListings.length} annonces insérées dans la base de données`);
        
        // Vérification
        const count = await Listing.countDocuments();
        console.log(`📈 Total d'annonces dans la base: ${count}`);
        
        // Afficher quelques exemples
        const examples = await Listing.find().limit(3).populate('owner', 'firstName lastName email');
        console.log('\n📋 Exemples d\'annonces créées:');
        examples.forEach(listing => {
            console.log(`- ${listing.title} (${listing.category}) - ${listing.price}€/jour`);
        });
        
    } catch (error) {
        console.error('❌ Erreur lors de l\'insertion des annonces:', error.message);
    } finally {
        mongoose.connection.close();
    }
};

seedListings();
