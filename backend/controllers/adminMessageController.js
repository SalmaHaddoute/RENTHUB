const asyncHandler = require('express-async-handler');

// @desc    Get admin messages for the current user
// @route   GET /api/admin/messages
// @access  Private
const getAdminMessages = asyncHandler(async (req, res) => {
  // Retourner une liste vide pour l'instant
  // Dans une vraie application, ces messages viendraient de la base de données
  const mockMessages = [];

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
