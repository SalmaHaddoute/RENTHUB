const asyncHandler = require('express-async-handler');
const Insurance = require('../models/Insurance');
const Reservation = require('../models/Reservation');

// @desc    Create insurance policy
// @route   POST /api/insurance
// @access  Private
const createInsurance = asyncHandler(async (req, res) => {
  const {
    reservationId,
    type,
    provider,
    coverageAmount,
    premium,
    coverageDetails
  } = req.body;

  const reservation = await Reservation.findById(reservationId);
  if (!reservation) {
    return res.status(404).json({ message: 'Reservation not found' });
  }

  // Check if user is owner or renter
  if (req.user._id.toString() !== reservation.owner.toString() && 
      req.user._id.toString() !== reservation.renter.toString()) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  // Generate unique policy number
  const policyCount = await Insurance.countDocuments();
  const policyNumber = `POL-${String(policyCount + 1).padStart(6, '0')}-${new Date().getFullYear()}`;

  const insurance = await Insurance.create({
    policyNumber,
    reservation: reservationId,
    type,
    provider,
    coverageAmount,
    premium,
    startDate: reservation.startDate,
    endDate: reservation.endDate,
    coverageDetails,
    purchasedBy: req.user._id
  });

  // Update reservation with insurance
  reservation.insurance = insurance._id;
  await reservation.save();

  const populatedInsurance = await Insurance.findById(insurance._id)
    .populate('reservation', 'listing owner renter startDate endDate');

  res.status(201).json(populatedInsurance);
});

// @desc    Get insurance by ID
// @route   GET /api/insurance/:id
// @access  Private
const getInsuranceById = asyncHandler(async (req, res) => {
  const insurance = await Insurance.findById(req.params.id)
    .populate('reservation', 'listing owner renter startDate endDate')
    .populate('purchasedBy', 'firstName lastName email');

  if (!insurance) {
    return res.status(404).json({ message: 'Insurance not found' });
  }

  // Check if user is authorized to view
  const userId = req.user._id.toString();
  const isOwner = insurance.reservation.owner.toString() === userId;
  const isRenter = insurance.reservation.renter.toString() === userId;
  const isPurchaser = insurance.purchasedBy._id.toString() === userId;
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isRenter && !isPurchaser && !isAdmin) {
    return res.status(401).json({ message: 'Not authorized to view this insurance' });
  }

  res.json(insurance);
});

// @desc    Get user insurances
// @route   GET /api/insurance
// @access  Private
const getUserInsurances = asyncHandler(async (req, res) => {
  const { status } = req.query;
  
  const insurances = await Insurance.find({})
    .populate('reservation', 'listing owner renter startDate endDate')
    .populate('purchasedBy', 'firstName lastName email')
    .sort({ createdAt: -1 });

  // Filter insurances where user is owner, renter, or purchaser
  const userInsurances = insurances.filter(insurance => {
    const userId = req.user._id.toString();
    return insurance.reservation.owner.toString() === userId || 
           insurance.reservation.renter.toString() === userId ||
           insurance.purchasedBy._id.toString() === userId;
  });

  // Filter by status if provided
  if (status) {
    return res.json(userInsurances.filter(i => i.status === status));
  }

  res.json(userInsurances);
});

// @desc    Get all insurances (Admin)
// @route   GET /api/insurance/all
// @access  Private/Admin
const getAllInsurances = asyncHandler(async (req, res) => {
  const { status, type, page = 1, limit = 10 } = req.query;
  
  const query = {};
  if (status) query.status = status;
  if (type) query.type = type;

  const insurances = await Insurance.find(query)
    .populate('reservation', 'listing owner renter startDate endDate')
    .populate('purchasedBy', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Insurance.countDocuments(query);

  res.json({
    insurances,
    pages: Math.ceil(total / limit),
    page: parseInt(page),
    total
  });
});

// @desc    File insurance claim
// @route   POST /api/insurance/:id/claim
// @access  Private
const fileClaim = asyncHandler(async (req, res) => {
  const { description, amount } = req.body;
  const insuranceId = req.params.id;

  const insurance = await Insurance.findById(insuranceId)
    .populate('reservation', 'owner renter');

  if (!insurance) {
    return res.status(404).json({ message: 'Insurance not found' });
  }

  // Check if user is authorized to file claim
  const userId = req.user._id.toString();
  const isOwner = insurance.reservation.owner.toString() === userId;
  const isRenter = insurance.reservation.renter.toString() === userId;

  if (!isOwner && !isRenter) {
    return res.status(401).json({ message: 'Not authorized to file claim for this insurance' });
  }

  // Generate claim number
  const claimCount = insurance.claims.length + 1;
  const claimNumber = `CLAIM-${insurance.policyNumber}-${String(claimCount).padStart(3, '0')}`;

  // Add claim
  insurance.claims.push({
    claimNumber,
    description,
    amount,
    status: 'pending',
    filedAt: new Date()
  });

  await insurance.save();

  const newClaim = insurance.claims[insurance.claims.length - 1];

  res.status(201).json({
    message: 'Claim filed successfully',
    claim: newClaim
  });
});

// @desc    Update insurance status
// @route   PUT /api/insurance/:id/status
// @access  Private/Admin
const updateInsuranceStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const insurance = await Insurance.findById(req.params.id);
  if (!insurance) {
    return res.status(404).json({ message: 'Insurance not found' });
  }

  insurance.status = status;
  await insurance.save();

  res.json({ message: 'Insurance status updated', insurance });
});

// @desc    Update claim status
// @route   PUT /api/insurance/:id/claims/:claimId/status
// @access  Private/Admin
const updateClaimStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const { claimId } = req.params;

  const insurance = await Insurance.findById(req.params.id);
  if (!insurance) {
    return res.status(404).json({ message: 'Insurance not found' });
  }

  const claim = insurance.claims.id(claimId);
  if (!claim) {
    return res.status(404).json({ message: 'Claim not found' });
  }

  claim.status = status;
  if (status === 'settled') {
    claim.resolvedAt = new Date();
  }

  await insurance.save();

  res.json({ message: 'Claim status updated', claim });
});

// @desc    Get insurance options/pricing
// @route   GET /api/insurance/options
// @access  Private
const getInsuranceOptions = asyncHandler(async (req, res) => {
  const { reservationValue, duration } = req.query;

  const options = [
    {
      type: 'basic',
      provider: 'SafeRent Insurance',
      coverageAmount: Math.min(reservationValue * 0.5, 1000),
      premium: Math.max(reservationValue * 0.02, 5),
      deductible: 100,
      coverageDetails: {
        theft: true,
        damage: false,
        liability: false,
        cancellation: true
      }
    },
    {
      type: 'premium',
      provider: 'SafeRent Insurance',
      coverageAmount: Math.min(reservationValue * 0.8, 2500),
      premium: Math.max(reservationValue * 0.04, 10),
      deductible: 50,
      coverageDetails: {
        theft: true,
        damage: true,
        liability: true,
        cancellation: true
      }
    },
    {
      type: 'comprehensive',
      provider: 'PremiumGuard Insurance',
      coverageAmount: reservationValue,
      premium: Math.max(reservationValue * 0.06, 15),
      deductible: 0,
      coverageDetails: {
        theft: true,
        damage: true,
        liability: true,
        cancellation: true
      }
    }
  ];

  res.json(options);
});

module.exports = {
  createInsurance,
  getInsuranceById,
  getUserInsurances,
  getAllInsurances,
  fileClaim,
  updateInsuranceStatus,
  updateClaimStatus,
  getInsuranceOptions
};
