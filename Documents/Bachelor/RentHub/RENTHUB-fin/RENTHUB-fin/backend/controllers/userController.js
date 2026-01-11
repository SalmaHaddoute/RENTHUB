const asyncHandler = require('express-async-handler');
const generateToken = require('../utils/generateToken');
const User = require('../models/User');

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isAdmin: user.isAdmin,
      avatar: user.avatar,
      token: generateToken(user._id),
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password, role, phoneNumber } = req.body;

  const userExists = await User.findOne({ email });

  if (userExists) {
    const passwordMatches = await userExists.matchPassword(password);
    if (passwordMatches) {
      if (role) {
        userExists.role = role;
      }
      if (phoneNumber) {
        userExists.phoneNumber = phoneNumber;
      }
      const saved = await userExists.save();
      return res.status(200).json({
        _id: saved._id,
        firstName: saved.firstName,
        lastName: saved.lastName,
        email: saved.email,
        role: saved.role,
        isAdmin: saved.isAdmin,
        token: generateToken(saved._id),
      });
    }
    res.status(400);
    throw new Error('User already exists');
  }

  const user = await User.create({
    firstName,
    lastName,
    email,
    password,
    role: role || 'locataire',
    phoneNumber,
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isAdmin: user.isAdmin,
      token: generateToken(user._id),
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      isAdmin: user.isAdmin,
      avatar: user.avatar,
      createdAt: user.createdAt,
    });
  } else {
    res.status(404);
    throw new Error('User not found');
  }
});

// @desc    Get all users (admin)
// @route   GET /api/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-password');
  res.json(users);
});

// @desc    Update user (self or admin)
// @route   PUT /api/users/:id
// @access  Private
const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Only self or admin can update
  const isSelf = req.user && req.user._id.toString() === id.toString();
  const isAdmin = req.user && req.user.role === 'admin';
  if (!isSelf && !isAdmin) {
    res.status(403);
    throw new Error('Not authorized to update this user');
  }

  const user = await User.findById(id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Allow updating limited fields
  const fields = ['firstName', 'lastName', 'email', 'phoneNumber', 'avatar', 'role'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) {
      user[f] = req.body[f];
    }
  });

  const updated = await user.save();
  res.json({
    _id: updated._id,
    firstName: updated.firstName,
    lastName: updated.lastName,
    email: updated.email,
    role: updated.role,
    isAdmin: updated.isAdmin,
    avatar: updated.avatar,
    token: generateToken(updated._id),
  });
});

// @desc    Toggle favorite listing
// @route   POST /api/users/favorites
// @access  Private
const toggleFavorite = asyncHandler(async (req, res) => {
  const { listingId } = req.body;
  
  console.log('Toggle favorite request:', { listingId, userId: req.user._id });
  
  const user = await User.findById(req.user._id);
  
  if (!user) {
    console.log('User not found');
    res.status(404);
    throw new Error('User not found');
  }

  console.log('Current favorites:', user.favorites);
  console.log('ListingId to toggle:', listingId);

  const isFavorite = user.favorites.includes(listingId);
  
  if (isFavorite) {
    // Remove from favorites
    user.favorites = user.favorites.filter(id => id.toString() !== listingId);
    console.log('Removing from favorites');
  } else {
    // Add to favorites
    user.favorites.push(listingId);
    console.log('Adding to favorites');
  }

  console.log('Updated favorites:', user.favorites);

  await user.save();
  
  res.json({
    favorites: user.favorites,
    isFavorite: !isFavorite
  });
});

// @desc    Get user favorites
// @route   GET /api/users/favorites
// @access  Private
const getFavorites = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'favorites',
    select: 'title price images location category rating reviewCount'
  });
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.json(user.favorites);
});

module.exports = {
  authUser,
  registerUser,
  getUserProfile,
  getUsers,
  updateUser,
  toggleFavorite,
  getFavorites,
};
