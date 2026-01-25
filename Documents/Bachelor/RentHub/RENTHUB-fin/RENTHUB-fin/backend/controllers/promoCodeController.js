const asyncHandler = require('express-async-handler');
const PromoCode = require('../models/PromoCode');
const Reservation = require('../models/Reservation');

// @desc    Create new promo code
// @route   POST /api/promocodes
// @access  Private/Admin
const createPromoCode = asyncHandler(async (req, res) => {
  const {
    code,
    description,
    discountType,
    discountValue,
    minAmount,
    maxDiscount,
    usageLimit,
    validFrom,
    validUntil,
    applicableTo,
    applicableUsers
  } = req.body;

  const promoCode = await PromoCode.create({
    code: code.toUpperCase(),
    description,
    discountType,
    discountValue,
    minAmount,
    maxDiscount,
    usageLimit,
    validFrom,
    validUntil,
    applicableTo,
    applicableUsers
  });

  res.status(201).json(promoCode);
});

// @desc    Get all promo codes
// @route   GET /api/promocodes
// @access  Private/Admin
const getPromoCodes = asyncHandler(async (req, res) => {
  const promoCodes = await PromoCode.find({}).populate('applicableUsers', 'firstName lastName email');
  res.json(promoCodes);
});

// @desc    Get promo code by ID
// @route   GET /api/promocodes/:id
// @access  Private/Admin
const getPromoCodeById = asyncHandler(async (req, res) => {
  const promoCode = await PromoCode.findById(req.params.id).populate('applicableUsers', 'firstName lastName email');
  
  if (promoCode) {
    res.json(promoCode);
  } else {
    res.status(404);
    throw new Error('Promo code not found');
  }
});

// @desc    Update promo code
// @route   PUT /api/promocodes/:id
// @access  Private/Admin
const updatePromoCode = asyncHandler(async (req, res) => {
  const promoCode = await PromoCode.findById(req.params.id);

  if (promoCode) {
    Object.assign(promoCode, req.body);
    if (req.body.code) {
      promoCode.code = req.body.code.toUpperCase();
    }
    const updatedPromoCode = await promoCode.save();
    res.json(updatedPromoCode);
  } else {
    res.status(404);
    throw new Error('Promo code not found');
  }
});

// @desc    Delete promo code
// @route   DELETE /api/promocodes/:id
// @access  Private/Admin
const deletePromoCode = asyncHandler(async (req, res) => {
  const promoCode = await PromoCode.findById(req.params.id);

  if (promoCode) {
    await promoCode.remove();
    res.json({ message: 'Promo code removed' });
  } else {
    res.status(404);
    throw new Error('Promo code not found');
  }
});

// @desc    Validate promo code
// @route   POST /api/promocodes/validate
// @access  Private
const validatePromoCode = asyncHandler(async (req, res) => {
  const { code, amount, userId } = req.body;

  const promoCode = await PromoCode.findOne({ 
    code: code.toUpperCase(),
    isActive: true
  });

  if (!promoCode) {
    return res.status(400).json({ message: 'Invalid promo code' });
  }

  // Check if promo code is still valid
  const now = new Date();
  if (now < promoCode.validFrom || now > promoCode.validUntil) {
    return res.status(400).json({ message: 'Promo code has expired' });
  }

  // Check usage limit
  if (promoCode.usageLimit && promoCode.usageCount >= promoCode.usageLimit) {
    return res.status(400).json({ message: 'Promo code usage limit reached' });
  }

  // Check minimum amount
  if (amount < promoCode.minAmount) {
    return res.status(400).json({ 
      message: `Minimum amount of ${promoCode.minAmount} required` 
    });
  }

  // Check if applicable to user
  if (promoCode.applicableTo === 'specific_users') {
    if (!userId || !promoCode.applicableUsers.includes(userId)) {
      return res.status(400).json({ message: 'Promo code not applicable to this user' });
    }
  }

  // Calculate discount
  let discountAmount = 0;
  if (promoCode.discountType === 'percentage') {
    discountAmount = (amount * promoCode.discountValue) / 100;
    if (promoCode.maxDiscount && discountAmount > promoCode.maxDiscount) {
      discountAmount = promoCode.maxDiscount;
    }
  } else {
    discountAmount = promoCode.discountValue;
  }

  res.json({
    valid: true,
    discountAmount,
    promoCode: {
      code: promoCode.code,
      description: promoCode.description,
      discountType: promoCode.discountType,
      discountValue: promoCode.discountValue
    }
  });
});

// @desc    Apply promo code to reservation
// @route   POST /api/promocodes/apply
// @access  Private
const applyPromoCode = asyncHandler(async (req, res) => {
  const { code, reservationId } = req.body;

  const promoCode = await PromoCode.findOne({ 
    code: code.toUpperCase(),
    isActive: true
  });

  if (!promoCode) {
    return res.status(400).json({ message: 'Invalid promo code' });
  }

  const reservation = await Reservation.findById(reservationId);
  if (!reservation) {
    return res.status(404).json({ message: 'Reservation not found' });
  }

  // Calculate discount
  let discountAmount = 0;
  if (promoCode.discountType === 'percentage') {
    discountAmount = (reservation.totalPrice * promoCode.discountValue) / 100;
    if (promoCode.maxDiscount && discountAmount > promoCode.maxDiscount) {
      discountAmount = promoCode.maxDiscount;
    }
  } else {
    discountAmount = promoCode.discountValue;
  }

  // Update reservation
  reservation.promoCode = promoCode._id;
  reservation.discountApplied = discountAmount;
  reservation.totalPrice = reservation.totalPrice - discountAmount;
  
  await reservation.save();

  // Increment usage count
  promoCode.usageCount += 1;
  await promoCode.save();

  res.json({
    message: 'Promo code applied successfully',
    discountAmount,
    newTotal: reservation.totalPrice
  });
});

module.exports = {
  createPromoCode,
  getPromoCodes,
  getPromoCodeById,
  updatePromoCode,
  deletePromoCode,
  validatePromoCode,
  applyPromoCode
};
