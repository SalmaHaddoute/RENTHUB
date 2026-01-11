const asyncHandler = require('express-async-handler');
const Listing = require('../models/Listing');

// @desc    Get all listings
// @route   GET /api/listings
// @access  Public
const getListings = asyncHandler(async (req, res) => {
  const { status, category, q } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
      { location: { $regex: q, $options: 'i' } },
    ];
  }

  const listings = await Listing.find(filter).populate('owner', 'firstName lastName email role');
  res.json(listings);
});

// @desc    Get single listing
// @route   GET /api/listings/:id
// @access  Public
const getListingById = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate('owner', 'firstName lastName email role');
  if (listing) {
    res.json(listing);
  } else {
    res.status(404);
    throw new Error('Listing not found');
  }
});

// @desc    Create listing
// @route   POST /api/listings
// @access  Private (loueur/admin)
const createListing = asyncHandler(async (req, res) => {
  const user = req.user;
  if (!user || (user.role !== 'loueur' && user.role !== 'admin')) {
    res.status(403);
    throw new Error('Not authorized to create listings');
  }

  const {
    title,
    description,
    category,
    price,
    deposit,
    location,
    address,
    images,
    features,
    rules,
    availability,
    options,
  } = req.body;

  const listing = new Listing({
    owner: user._id,
    title,
    description,
    category,
    price,
    deposit,
    location,
    address,
    images: images || [],
    features: features || [],
    rules: rules || [],
    availability: availability || { minDays: 1, maxDays: 30 },
    options: options || { delivery: false, insurance: false, instantBooking: false },
    status: 'published',
  });

  const created = await listing.save();
  res.status(201).json(created);
});

// @desc    Update listing
// @route   PUT /api/listings/:id
// @access  Private (owner/admin)
const updateListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    res.status(404);
    throw new Error('Listing not found');
  }
  const isOwner = listing.owner.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    res.status(403);
    throw new Error('Not authorized to update this listing');
  }

  const fields = [
    'title',
    'description',
    'category',
    'price',
    'deposit',
    'location',
    'address',
    'images',
    'features',
    'rules',
    'availability',
    'options',
    'status',
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) {
      listing[f] = req.body[f];
    }
  });

  const updated = await listing.save();
  res.json(updated);
});

// @desc    Delete listing
// @route   DELETE /api/listings/:id
// @access  Private (owner/admin)
const deleteListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    res.status(404);
    throw new Error('Listing not found');
  }
  const isOwner = listing.owner.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    res.status(403);
    throw new Error('Not authorized to delete this listing');
  }

  await listing.deleteOne();
  res.json({ message: 'Listing removed' });
});

// @desc    Update listing status (approve/reject/pending)
// @route   PATCH /api/listings/:id/status
// @access  Private (admin)
const updateListingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['published', 'rejected', 'pending', 'unavailable'].includes(status)) {
    res.status(400);
    throw new Error('Invalid status');
  }

  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    res.status(404);
    throw new Error('Listing not found');
  }

  if (req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Only admin can change status');
  }

  listing.status = status;
  const saved = await listing.save();
  res.json(saved);
});

module.exports = {
  getListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
  updateListingStatus,
};
