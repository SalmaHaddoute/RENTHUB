const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Referral = require('../models/Referral');
const LoyaltyProgram = require('../models/LoyaltyProgram');
const crypto = require('crypto');

// @desc    Generate referral code for user
// @route   POST /api/referrals/generate
// @access  Private
const generateReferralCode = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  
  if (user.referralCode) {
    return res.json({ referralCode: user.referralCode });
  }

  // Generate unique referral code
  let referralCode;
  let isUnique = false;
  
  while (!isUnique) {
    referralCode = crypto.randomBytes(4).toString('hex').toUpperCase();
    const existing = await User.findOne({ referralCode });
    if (!existing) {
      isUnique = true;
    }
  }

  user.referralCode = referralCode;
  await user.save();

  res.json({ referralCode });
});

// @desc    Create referral when user signs up with referral code
// @route   POST /api/referrals/create
// @access  Private
const createReferral = asyncHandler(async (req, res) => {
  const { referralCode } = req.body;
  const userId = req.user._id;

  // Find referrer
  const referrer = await User.findOne({ referralCode });
  if (!referrer) {
    return res.status(400).json({ message: 'Invalid referral code' });
  }

  // Check if user was already referred
  const existingReferral = await Referral.findOne({ referred: userId });
  if (existingReferral) {
    return res.status(400).json({ message: 'User already referred' });
  }

  // Create referral
  const referral = await Referral.create({
    referrer: referrer._id,
    referred: userId,
    referralCode,
    status: 'pending',
    completionCondition: 'first_reservation'
  });

  // Update referred user
  const referredUser = await User.findById(userId);
  referredUser.referredBy = referrer._id;
  await referredUser.save();

  res.status(201).json(referral);
});

// @desc    Get referral statistics
// @route   GET /api/referrals/stats
// @access  Private
const getReferralStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const referrals = await Referral.find({ referrer: userId })
    .populate('referred', 'firstName lastName email createdAt')
    .sort({ createdAt: -1 });

  const stats = {
    total: referrals.length,
    pending: referrals.filter(r => r.status === 'pending').length,
    completed: referrals.filter(r => r.status === 'completed').length,
    rewarded: referrals.filter(r => r.status === 'rewarded').length,
    totalEarned: referrals.reduce((sum, r) => sum + (r.rewardAmount || 0), 0)
  };

  res.json({
    stats,
    referrals
  });
});

// @desc    Complete referral (triggered by first reservation)
// @route   POST /api/referrals/complete
// @access  Private
const completeReferral = asyncHandler(async (req, res) => {
  const { reservationId } = req.body;
  const userId = req.user._id;

  const referral = await Referral.findOne({ 
    referred: userId,
    status: 'pending'
  });

  if (!referral) {
    return res.status(404).json({ message: 'No pending referral found' });
  }

  // Update referral status
  referral.status = 'completed';
  referral.completedAt = new Date();
  referral.rewardAmount = 10; // 10 credits reward
  referral.rewardType = 'credits';
  await referral.save();

  // Add credits to referrer's loyalty program
  let loyaltyProgram = await LoyaltyProgram.findOne({ user: referral.referrer });
  if (!loyaltyProgram) {
    loyaltyProgram = await LoyaltyProgram.create({
      user: referral.referrer,
      points: 0,
      tier: 'bronze'
    });
  }

  loyaltyProgram.points += referral.rewardAmount;
  loyaltyProgram.referralCount += 1;
  await loyaltyProgram.save();

  // Mark referral as rewarded
  referral.status = 'rewarded';
  referral.rewardedAt = new Date();
  await referral.save();

  res.json({ 
    message: 'Referral completed successfully',
    rewardAmount: referral.rewardAmount
  });
});

// @desc    Get all referrals (Admin)
// @route   GET /api/referrals
// @access  Private/Admin
const getAllReferrals = asyncHandler(async (req, res) => {
  const referrals = await Referral.find({})
    .populate('referrer', 'firstName lastName email')
    .populate('referred', 'firstName lastName email')
    .sort({ createdAt: -1 });

  res.json(referrals);
});

// @desc    Get referral leaderboard
// @route   GET /api/referrals/leaderboard
// @access  Private
const getLeaderboard = asyncHandler(async (req, res) => {
  const leaderboard = await Referral.aggregate([
    {
      $match: { status: { $in: ['completed', 'rewarded'] } }
    },
    {
      $group: {
        _id: '$referrer',
        totalReferrals: { $sum: 1 },
        completedReferrals: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        rewardedReferrals: {
          $sum: { $cond: [{ $eq: ['$status', 'rewarded'] }, 1, 0] }
        },
        totalRewards: { $sum: '$rewardAmount' }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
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
        totalReferrals: 1,
        completedReferrals: 1,
        rewardedReferrals: 1,
        totalRewards: 1,
        firstName: '$user.firstName',
        lastName: '$user.lastName',
        avatar: '$user.avatar'
      }
    },
    {
      $sort: { totalReferrals: -1 }
    },
    {
      $limit: 10
    }
  ]);

  res.json(leaderboard);
});

module.exports = {
  generateReferralCode,
  createReferral,
  getReferralStats,
  completeReferral,
  getAllReferrals,
  getLeaderboard
};
