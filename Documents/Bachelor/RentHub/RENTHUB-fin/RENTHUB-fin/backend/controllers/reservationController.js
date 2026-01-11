const asyncHandler = require('express-async-handler');
const Reservation = require('../models/Reservation');
const Listing = require('../models/Listing');
const User = require('../models/User');

// @desc    Create a reservation
// @route   POST /api/reservations
// @access  Private
const createReservation = asyncHandler(async (req, res) => {
  const { listingId, startDate, endDate } = req.body;

  // Verify listing exists
  const listing = await Listing.findById(listingId);
  if (!listing) {
    res.status(404);
    throw new Error('Listing not found');
  }

  // Check if listing is available
  if (listing.status !== 'published') {
    res.status(400);
    throw new Error('Listing is not available for reservation');
  }

  // Calculate total days and price
  const start = new Date(startDate);
  const end = new Date(endDate);
  const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
  
  console.log('Backend calculation:', {
    startDate,
    endDate,
    start,
    end,
    totalDays,
    minDays: listing.availability.minDays,
    maxDays: listing.availability.maxDays
  });
  
  if (totalDays < listing.availability.minDays || totalDays > listing.availability.maxDays) {
    res.status(400);
    throw new Error(`Reservation duration must be between ${listing.availability.minDays} and ${listing.availability.maxDays} days`);
  }

  const totalPrice = totalDays * listing.price;

  // Check for overlapping reservations
  const overlappingReservation = await Reservation.findOne({
    listing: listingId,
    status: { $in: ['pending', 'approved'] },
    $or: [
      { startDate: { $lte: start }, endDate: { $gte: start } },
      { startDate: { $lte: end }, endDate: { $gte: end } },
      { startDate: { $gte: start }, endDate: { $lte: end } }
    ]
  });

  if (overlappingReservation) {
    res.status(400);
    throw new Error('Listing is already reserved for these dates');
  }

  // Create reservation
  const reservation = await Reservation.create({
    listing: listingId,
    renter: req.user._id,
    owner: listing.owner,
    startDate: start,
    endDate: end,
    totalPrice,
    totalDays,
    status: 'pending',
    paymentStatus: 'pending'
  });

  const populatedReservation = await Reservation.findById(reservation._id)
    .populate('listing', 'title price images location')
    .populate('renter', 'firstName lastName email')
    .populate('owner', 'firstName lastName email');

  res.status(201).json(populatedReservation);
});

// @desc    Get all reservations for a user
// @route   GET /api/reservations
// @access  Private
const getReservations = asyncHandler(async (req, res) => {
  const { status, listingId } = req.query;
  
  console.log('getReservations called by user:', req.user._id, 'role:', req.user.role);
  
  let filter;
  
  // Si l'utilisateur est admin, il peut voir toutes les réservations
  if (req.user.role === 'admin') {
    filter = {};
  } else {
    // Sinon, il ne voit que ses propres réservations (comme loueur ou locataire)
    filter = {
      $or: [
        { renter: req.user._id },
        { owner: req.user._id }
      ]
    };
  }

  if (status) {
    filter.status = status;
  }

  if (listingId) {
    filter.listing = listingId;
  }

  console.log('Filter applied:', filter);

  const reservations = await Reservation.find(filter)
    .populate('listing', 'title price images location')
    .populate('renter', 'firstName lastName email phoneNumber')
    .populate('owner', 'firstName lastName email phoneNumber')
    .sort({ createdAt: -1 });

  console.log('Reservations found:', reservations.length);

  res.json(reservations);
});

// @desc    Get single reservation
// @route   GET /api/reservations/:id
// @access  Private
const getReservationById = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id)
    .populate('listing', 'title price images location')
    .populate('renter', 'firstName lastName email phoneNumber')
    .populate('owner', 'firstName lastName email phoneNumber');

  if (!reservation) {
    res.status(404);
    throw new Error('Reservation not found');
  }

  // Check if user is authorized (renter, owner, or admin)
  if (reservation.renter._id.toString() !== req.user._id.toString() && 
      reservation.owner._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin') {
    res.status(401);
    throw new Error('Not authorized to view this reservation');
  }

  res.json(reservation);
});

// @desc    Update reservation
// @route   PUT /api/reservations/:id
// @access  Private
const updateReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);

  if (!reservation) {
    res.status(404);
    throw new Error('Reservation not found');
  }

  // Check if user is authorized (owner can approve/reject, renter can cancel, admin can do anything)
  const isOwner = reservation.owner.toString() === req.user._id.toString();
  const isRenter = reservation.renter.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isRenter && !isAdmin) {
    res.status(401);
    throw new Error('Not authorized to update this reservation');
  }

  const { status, paymentStatus } = req.body;

  // Only admins can approve/reject reservations (owners cannot approve their own)
  if (isAdmin && ['approved', 'rejected'].includes(status)) {
    reservation.status = status;
  }

  // Only owners can confirm reservations (after admin approval)
  if (isOwner && status === 'confirmed' && reservation.status === 'approved') {
    reservation.status = 'confirmed';
  }

  // Only owners can mark reservations as completed/returned
  if (isOwner && status === 'completed' && (reservation.status === 'approved' || reservation.status === 'confirmed')) {
    reservation.status = 'completed';
  }

  // Only renters can cancel reservations
  if (isRenter && status === 'cancelled') {
    if (reservation.status === 'approved' || reservation.status === 'confirmed') {
      res.status(400);
      throw new Error('Cannot cancel an approved or confirmed reservation');
    }
    reservation.status = 'cancelled';
  }

  // Update payment status if provided
  if (paymentStatus) {
    reservation.paymentStatus = paymentStatus;
  }

  const updatedReservation = await reservation.save();

  const populatedReservation = await Reservation.findById(updatedReservation._id)
    .populate('listing', 'title price images location')
    .populate('renter', 'firstName lastName email phoneNumber')
    .populate('owner', 'firstName lastName email phoneNumber');

  res.json(populatedReservation);
});

// @desc    Delete reservation
// @route   DELETE /api/reservations/:id
// @access  Private
const deleteReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);

  if (!reservation) {
    res.status(404);
    throw new Error('Reservation not found');
  }

  // Only owners, renters, or admins can delete reservations
  const isOwner = reservation.owner.toString() === req.user._id.toString();
  const isRenter = reservation.renter.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isRenter && !isAdmin) {
    res.status(401);
    throw new Error('Not authorized to delete this reservation');
  }

  await reservation.deleteOne();

  res.json({ message: 'Reservation removed' });
});

module.exports = {
  createReservation,
  getReservations,
  getReservationById,
  updateReservation,
  deleteReservation,
};
