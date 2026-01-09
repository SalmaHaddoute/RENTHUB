const asyncHandler = require('express-async-handler');

// @desc    Get admin messages for the current user
// @route   GET /api/admin/messages
// @access  Private
const getAdminMessages = asyncHandler(async (req, res) => {
  // Pour l'instant, retournons des messages de test
  // Dans une vraie application, ces messages viendraient de la base de données
  const mockMessages = [
    {
      _id: '1',
      title: 'Review signalée',
      message: 'Votre review sur "Appartement moderne centre-ville" a été signalée par d\'autres utilisateurs.',
      type: 'review_flagged',
      reviewId: 'review123',
      reviewDetails: {
        rating: 2,
        comment: 'Très déçu par la qualité du service.',
        user: {
          firstName: 'Jean',
          lastName: 'Dupont'
        },
        listing: {
          title: 'Appartement moderne centre-ville',
          _id: 'listing123'
        }
      },
      createdAt: new Date().toISOString(),
      read: false,
      flagged: true
    },
    {
      _id: '2',
      title: 'Review supprimée',
      message: 'Votre review sur "Studio lumineux" a été supprimée pour non-respect des conditions.',
      type: 'review_deleted',
      reviewId: 'review456',
      reviewDetails: {
        rating: 1,
        comment: 'Service terrible, ne recommande pas.',
        user: {
          firstName: 'Marie',
          lastName: 'Martin'
        },
        listing: {
          title: 'Studio lumineux',
          _id: 'listing456'
        }
      },
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      read: true,
      flagged: false
    },
    {
      _id: '3',
      title: 'Avertissement de review',
      message: 'Votre review contient un langage inapproprié. Merci de modifier votre commentaire.',
      type: 'review_warning',
      reviewId: 'review789',
      reviewDetails: {
        rating: 3,
        comment: 'Le service était correct mais pourrait être amélioré.',
        user: {
          firstName: 'Pierre',
          lastName: 'Durand'
        },
        listing: {
          title: 'Maison avec jardin',
          _id: 'listing789'
        }
      },
      createdAt: new Date(Date.now() - 172800000).toISOString(),
      read: false,
      flagged: false
    }
  ];

  res.json({ messages: mockMessages });
});

// @desc    Mark message as read
// @route   PUT /api/admin/messages/:id/read
// @access  Private
const markMessageAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  // Dans une vraie application, nous mettrions à jour le message dans la base de données
  // Pour l'instant, nous retournons simplement une réponse de succès
  
  res.json({ message: 'Message marqué comme lu avec succès' });
});

module.exports = {
  getAdminMessages,
  markMessageAsRead,
};
