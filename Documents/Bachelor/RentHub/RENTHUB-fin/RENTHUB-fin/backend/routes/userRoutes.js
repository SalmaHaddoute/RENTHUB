const express = require('express');
const router = express.Router();
const {
  authUser,
  registerUser,
  getUserProfile,
  getUsers,
  updateUser,
  toggleFavorite,
  getFavorites,
} = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/', registerUser);
router.post('/login', authUser);
router.get('/profile', protect, getUserProfile);
router.get('/', protect, admin, getUsers);
router.put('/:id', protect, updateUser);
router.post('/favorites', protect, toggleFavorite);
router.get('/favorites', protect, getFavorites);

module.exports = router;
