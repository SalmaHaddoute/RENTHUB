const asyncHandler = require('express-async-handler');
const DigitalContract = require('../models/DigitalContract');
const Reservation = require('../models/Reservation');
const User = require('../models/User');

// @desc    Create digital contract
// @route   POST /api/contracts
// @access  Private
const createDigitalContract = asyncHandler(async (req, res) => {
  const { reservationId, template, terms, specialConditions } = req.body;

  const reservation = await Reservation.findById(reservationId)
    .populate('owner renter');

  if (!reservation) {
    return res.status(404).json({ message: 'Reservation not found' });
  }

  // Check if user is owner or renter
  if (req.user._id.toString() !== reservation.owner._id.toString() && 
      req.user._id.toString() !== reservation.renter._id.toString()) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  // Generate unique contract number
  const contractCount = await DigitalContract.countDocuments();
  const contractNumber = `DC-${String(contractCount + 1).padStart(6, '0')}-${new Date().getFullYear()}`;

  const contract = await DigitalContract.create({
    reservation: reservationId,
    contractNumber,
    template,
    terms,
    specialConditions,
    status: 'pending_signature',
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
  });

  const populatedContract = await DigitalContract.findById(contract._id)
    .populate('reservation', 'listing owner renter startDate endDate totalPrice');

  res.status(201).json(populatedContract);
});

// @desc    Sign digital contract
// @route   POST /api/contracts/:id/sign
// @access  Private
const signContract = asyncHandler(async (req, res) => {
  const { signature, role } = req.body;
  const contractId = req.params.id;

  const contract = await DigitalContract.findById(contractId)
    .populate('reservation', 'owner renter');

  if (!contract) {
    return res.status(404).json({ message: 'Contract not found' });
  }

  // Check if user is authorized to sign
  const userId = req.user._id.toString();
  const isOwner = contract.reservation.owner.toString() === userId;
  const isRenter = contract.reservation.renter.toString() === userId;

  if (!isOwner && !isRenter) {
    return res.status(401).json({ message: 'Not authorized to sign this contract' });
  }

  // Check if role matches user
  if ((role === 'owner' && !isOwner) || (role === 'renter' && !isRenter)) {
    return res.status(400).json({ message: 'Role does not match user' });
  }

  // Check if already signed
  const existingSignature = contract.signatures.find(s => s.user.toString() === userId);
  if (existingSignature) {
    return res.status(400).json({ message: 'Contract already signed by this user' });
  }

  // Add signature
  contract.signatures.push({
    user: req.user._id,
    role,
    signature,
    ipAddress: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Check if all parties have signed
  const ownerSigned = contract.signatures.some(s => s.role === 'owner');
  const renterSigned = contract.signatures.some(s => s.role === 'renter');

  if (ownerSigned && renterSigned) {
    contract.status = 'signed';
  }

  await contract.save();

  res.json({
    message: 'Contract signed successfully',
    contract
  });
});

// @desc    Get contract by ID
// @route   GET /api/contracts/:id
// @access  Private
const getContractById = asyncHandler(async (req, res) => {
  const contract = await DigitalContract.findById(req.params.id)
    .populate('reservation', 'listing owner renter startDate endDate totalPrice')
    .populate('signatures.user', 'firstName lastName email');

  if (!contract) {
    return res.status(404).json({ message: 'Contract not found' });
  }

  // Check if user is authorized to view
  const userId = req.user._id.toString();
  const isOwner = contract.reservation.owner.toString() === userId;
  const isRenter = contract.reservation.renter.toString() === userId;
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isRenter && !isAdmin) {
    return res.status(401).json({ message: 'Not authorized to view this contract' });
  }

  res.json(contract);
});

// @desc    Get user contracts
// @route   GET /api/contracts
// @access  Private
const getUserContracts = asyncHandler(async (req, res) => {
  const { status } = req.query;
  
  const contracts = await DigitalContract.find({})
    .populate({
      path: 'reservation',
      populate: {
        path: 'owner renter listing',
        select: 'firstName lastName email title'
      }
    })
    .populate('signatures.user', 'firstName lastName email')
    .sort({ createdAt: -1 });

  // Filter contracts where user is owner or renter
  const userContracts = contracts.filter(contract => {
    const userId = req.user._id.toString();
    return contract.reservation.owner._id.toString() === userId || 
           contract.reservation.renter._id.toString() === userId;
  });

  // Filter by status if provided
  if (status) {
    return res.json(userContracts.filter(c => c.status === status));
  }

  res.json(userContracts);
});

// @desc    Get all contracts (Admin)
// @route   GET /api/contracts/all
// @access  Private/Admin
const getAllContracts = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  const query = {};
  if (status) query.status = status;

  const contracts = await DigitalContract.find(query)
    .populate({
      path: 'reservation',
      populate: {
        path: 'owner renter listing',
        select: 'firstName lastName email title'
      }
    })
    .populate('signatures.user', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await DigitalContract.countDocuments(query);

  res.json({
    contracts,
    pages: Math.ceil(total / limit),
    page: parseInt(page),
    total
  });
});

// @desc    Update contract status
// @route   PUT /api/contracts/:id/status
// @access  Private/Admin
const updateContractStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const contract = await DigitalContract.findById(req.params.id);
  if (!contract) {
    return res.status(404).json({ message: 'Contract not found' });
  }

  contract.status = status;
  await contract.save();

  res.json({ message: 'Contract status updated', contract });
});

// @desc    Generate contract PDF
// @route   GET /api/contracts/:id/pdf
// @access  Private
const generateContractPDF = asyncHandler(async (req, res) => {
  const contract = await DigitalContract.findById(req.params.id)
    .populate('reservation', 'listing owner renter startDate endDate totalPrice');

  if (!contract) {
    return res.status(404).json({ message: 'Contract not found' });
  }

  // Check authorization
  const userId = req.user._id.toString();
  const isOwner = contract.reservation.owner.toString() === userId;
  const isRenter = contract.reservation.renter.toString() === userId;
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isRenter && !isAdmin) {
    return res.status(401).json({ message: 'Not authorized' });
  }

  // In a real implementation, you would generate a PDF here
  // For now, return a placeholder URL
  const pdfUrl = `https://api.renthub.com/contracts/${contract._id}/pdf`;
  
  contract.pdfUrl = pdfUrl;
  await contract.save();

  res.json({ pdfUrl });
});

module.exports = {
  createDigitalContract,
  signContract,
  getContractById,
  getUserContracts,
  getAllContracts,
  updateContractStatus,
  generateContractPDF
};
