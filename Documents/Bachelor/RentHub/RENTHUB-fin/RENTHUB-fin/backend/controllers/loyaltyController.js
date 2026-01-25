const asyncHandler = require('express-async-handler');
const LoyaltyProgram = require('../models/LoyaltyProgram');
const User = require('../models/User');
const Reservation = require('../models/Reservation');

// @desc    Get user loyalty program
// @route   GET /api/loyalty
// @access  Private
const getUserLoyaltyProgram = asyncHandler(async (req, res) => {
  let loyaltyProgram = await LoyaltyProgram.findOne({ user: req.user._id })
    .populate('rewards.relatedReservation', 'listing totalPrice');

  if (!loyaltyProgram) {
    // Create loyalty program for user
    loyaltyProgram = await LoyaltyProgram.create({
      user: req.user._id,
      points: 0,
      tier: 'bronze',
      nextTierPoints: 100
    });
  }

  res.json(loyaltyProgram);
});

// @desc    Add points for reservation
// @route   POST /api/loyalty/add-points
// @access  Private
const addReservationPoints = asyncHandler(async (req, res) => {
  const { reservationId } = req.body;

  const reservation = await Reservation.findById(reservationId);
  if (!reservation) {
    return res.status(404).json({ message: 'Reservation not found' });
  }

  // Check if user is renter
  if (req.user._id.toString() !== reservation.renter.toString()) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  let loyaltyProgram = await LoyaltyProgram.findOne({ user: req.user._id });
  if (!loyaltyProgram) {
    loyaltyProgram = await LoyaltyProgram.create({
      user: req.user._id,
      points: 0,
      tier: 'bronze',
      nextTierPoints: 100
    });
  }

  // Calculate points (1 point per euro spent)
  const pointsEarned = Math.floor(reservation.totalPrice);
  
  // Add bonus points based on tier
  let bonusPoints = 0;
  switch (loyaltyProgram.tier) {
    case 'silver':
      bonusPoints = Math.floor(pointsEarned * 0.1);
      break;
    case 'gold':
      bonusPoints = Math.floor(pointsEarned * 0.2);
      break;
    case 'platinum':
      bonusPoints = Math.floor(pointsEarned * 0.3);
      break;
  }

  const totalPoints = pointsEarned + bonusPoints;

  // Add reward
  loyaltyProgram.rewards.push({
    type: 'points',
    value: totalPoints,
    description: `Points earned from reservation ${reservationId}`,
    earnedFrom: 'reservation',
    relatedReservation: reservationId,
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year
  });

  // Update loyalty program
  loyaltyProgram.points += totalPoints;
  loyaltyProgram.totalReservations += 1;
  loyaltyProgram.totalSpent += reservation.totalPrice;

  // Update reservation with points earned
  reservation.loyaltyPointsEarned = totalPoints;
  await reservation.save();

  // Check for tier upgrade
  await checkTierUpgrade(loyaltyProgram);

  await loyaltyProgram.save();

  res.json({
    message: 'Points added successfully',
    pointsEarned: totalPoints,
    currentPoints: loyaltyProgram.points,
    currentTier: loyaltyProgram.tier
  });
});

// @desc    Add points for review
// @route   POST /api/loyalty/add-review-points
// @access  Private
const addReviewPoints = asyncHandler(async (req, res) => {
  const { reviewId } = req.body;

  let loyaltyProgram = await LoyaltyProgram.findOne({ user: req.user._id });
  if (!loyaltyProgram) {
    loyaltyProgram = await LoyaltyProgram.create({
      user: req.user._id,
      points: 0,
      tier: 'bronze',
      nextTierPoints: 100
    });
  }

  const reviewPoints = 10; // 10 points for leaving a review

  loyaltyProgram.rewards.push({
    type: 'points',
    value: reviewPoints,
    description: `Points earned for leaving review`,
    earnedFrom: 'review',
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
  });

  loyaltyProgram.points += reviewPoints;
  await checkTierUpgrade(loyaltyProgram);
  await loyaltyProgram.save();

  res.json({
    message: 'Review points added successfully',
    pointsEarned: reviewPoints,
    currentPoints: loyaltyProgram.points
  });
});

// @desc    Redeem points for discount
// @route   POST /api/loyalty/redeem
// @access  Private
const redeemPoints = asyncHandler(async (req, res) => {
  const { points, reservationId } = req.body;

  let loyaltyProgram = await LoyaltyProgram.findOne({ user: req.user._id });
  if (!loyaltyProgram) {
    return res.status(404).json({ message: 'Loyalty program not found' });
  }

  if (loyaltyProgram.points < points) {
    return res.status(400).json({ message: 'Insufficient points' });
  }

  // Calculate discount (100 points = 1 euro)
  const discountAmount = points / 100;

  // Update reservation
  const reservation = await Reservation.findById(reservationId);
  if (!reservation) {
    return res.status(404).json({ message: 'Reservation not found' });
  }

  reservation.discountApplied += discountAmount;
  reservation.totalPrice -= discountAmount;
  await reservation.save();

  // Add reward record
  loyaltyProgram.rewards.push({
    type: 'discount',
    value: points,
    description: `Redeemed ${points} points for ${discountAmount}€ discount`,
    earnedFrom: 'reservation',
    relatedReservation: reservationId,
    isUsed: true,
    usedAt: new Date()
  });

  // Deduct points
  loyaltyProgram.points -= points;
  await loyaltyProgram.save();

  res.json({
    message: 'Points redeemed successfully',
    discountAmount,
    remainingPoints: loyaltyProgram.points
  });
});

// @desc    Get loyalty leaderboard
// @route   GET /api/loyalty/leaderboard
// @access  Private
const getLoyaltyLeaderboard = asyncHandler(async (req, res) => {
  const leaderboard = await LoyaltyProgram.aggregate([
    {
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'user'
      }
    },
    {
      $unwind: '$user'
    },
    {
      $project: {
        _id: 1,
        points: 1,
        tier: 1,
        totalReservations: 1,
        totalSpent: 1,
        firstName: '$user.firstName',
        lastName: '$user.lastName',
        avatar: '$user.avatar'
      }
    },
    {
      $sort: { points: -1 }
    },
    {
      $limit: 10
    }
  ]);

  res.json(leaderboard);
});

// @desc    Get loyalty statistics (Admin)
// @route   GET /api/loyalty/stats
// @access  Private/Admin
const getLoyaltyStats = asyncHandler(async (req, res) => {
  const stats = await LoyaltyProgram.aggregate([
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        totalPoints: { $sum: '$points' },
        averagePoints: { $avg: '$points' },
        tierDistribution: {
          $push: '$tier'
        }
      }
    }
  ]);

  const tierStats = await LoyaltyProgram.aggregate([
    {
      $group: {
        _id: '$tier',
        count: { $sum: 1 },
        totalPoints: { $sum: '$points' },
        averagePoints: { $avg: '$points' }
      }
    }
  ]);

  const topUsers = await LoyaltyProgram.find({})
    .populate('user', 'firstName lastName email avatar')
    .sort({ points: -1 })
    .limit(10);

  res.json({
    summary: stats[0] || { totalUsers: 0, totalPoints: 0, averagePoints: 0 },
    tierDistribution: tierStats,
    topUsers
  });
});

// Helper function to check tier upgrade
const checkTierUpgrade = async (loyaltyProgram) => {
  const currentTier = loyaltyProgram.tier;
  let newTier = currentTier;
  let nextTierPoints = loyaltyProgram.nextTierPoints;

  const tiers = {
    bronze: { min: 0, max: 99, next: 100 },
    silver: { min: 100, max: 499, next: 500 },
    gold: { min: 500, max: 999, next: 1000 },
    platinum: { min: 1000, max: Infinity, next: null }
  };

  if (loyaltyProgram.points >= 1000 && currentTier !== 'platinum') {
    newTier = 'platinum';
    nextTierPoints = null;
  } else if (loyaltyProgram.points >= 500 && currentTier !== 'gold') {
    newTier = 'gold';
    nextTierPoints = 1000;
  } else if (loyaltyProgram.points >= 100 && currentTier !== 'silver') {
    newTier = 'silver';
    nextTierPoints = 500;
  }

  if (newTier !== currentTier) {
    loyaltyProgram.tier = newTier;
    loyaltyProgram.nextTierPoints = nextTierPoints;
    
    // Add milestone
    loyaltyProgram.milestones.push({
      type: 'tier_upgrade',
      description: `Upgraded to ${newTier} tier`,
      points: loyaltyProgram.points,
      achievedAt: new Date()
    });
  }
};

module.exports = {
  getUserLoyaltyProgram,
  addReservationPoints,
  addReviewPoints,
  redeemPoints,
  getLoyaltyLeaderboard,
  getLoyaltyStats
};
