const asyncHandler = require('express-async-handler');
const Invoice = require('../models/Invoice');
const Reservation = require('../models/Reservation');
const User = require('../models/User');

// @desc    Create new invoice
// @route   POST /api/invoices
// @access  Private/Admin
const createInvoice = asyncHandler(async (req, res) => {
  const {
    user,
    type,
    reservation,
    amount,
    dueDate,
    items,
    taxRate,
    notes
  } = req.body;

  // Generate unique invoice number
  const invoiceCount = await Invoice.countDocuments();
  const invoiceNumber = `INV-${String(invoiceCount + 1).padStart(6, '0')}-${new Date().getFullYear()}`;

  const taxAmount = amount * (taxRate || 0) / 100;
  const totalAmount = amount + taxAmount;

  const invoice = await Invoice.create({
    invoiceNumber,
    user,
    type,
    reservation,
    amount,
    taxRate: taxRate || 0,
    taxAmount,
    totalAmount,
    dueDate,
    items,
    notes
  });

  const populatedInvoice = await Invoice.findById(invoice._id)
    .populate('user', 'firstName lastName email')
    .populate('reservation', 'listing totalPrice');

  res.status(201).json(populatedInvoice);
});

// @desc    Get all invoices
// @route   GET /api/invoices
// @access  Private/Admin
const getInvoices = asyncHandler(async (req, res) => {
  const { status, type, page = 1, limit = 10 } = req.query;
  
  const query = {};
  if (status) query.status = status;
  if (type) query.type = type;

  const invoices = await Invoice.find(query)
    .populate('user', 'firstName lastName email')
    .populate('reservation', 'listing totalPrice')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Invoice.countDocuments(query);

  res.json({
    invoices,
    pages: Math.ceil(total / limit),
    page: parseInt(page),
    total
  });
});

// @desc    Get user invoices
// @route   GET /api/invoices/user
// @access  Private
const getUserInvoices = asyncHandler(async (req, res) => {
  const { status, type } = req.query;
  
  const query = { user: req.user._id };
  if (status) query.status = status;
  if (type) query.type = type;

  const invoices = await Invoice.find(query)
    .populate('reservation', 'listing totalPrice')
    .sort({ createdAt: -1 });

  res.json(invoices);
});

// @desc    Get invoice by ID
// @route   GET /api/invoices/:id
// @access  Private
const getInvoiceById = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id)
    .populate('user', 'firstName lastName email address city country')
    .populate('reservation', 'listing totalPrice totalDays');

  if (!invoice) {
    res.status(404);
    throw new Error('Invoice not found');
  }

  // Check if user is admin or invoice owner
  if (req.user.role !== 'admin' && invoice.user._id.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized to access this invoice');
  }

  res.json(invoice);
});

// @desc    Update invoice status
// @route   PUT /api/invoices/:id/status
// @access  Private/Admin
const updateInvoiceStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) {
    res.status(404);
    throw new Error('Invoice not found');
  }

  invoice.status = status;
  if (status === 'paid') {
    invoice.paidDate = new Date();
  }

  const updatedInvoice = await invoice.save();
  res.json(updatedInvoice);
});

// @desc    Generate commission invoices automatically
// @route   POST /api/invoices/generate-commissions
// @access  Private/Admin
const generateCommissionInvoices = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.body;

  // Find completed reservations within date range
  const reservations = await Reservation.find({
    status: 'completed',
    createdAt: {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    }
  }).populate('owner', 'firstName lastName email');

  const invoices = [];
  const commissionRate = 0.1; // 10% commission

  for (const reservation of reservations) {
    // Check if commission invoice already exists
    const existingInvoice = await Invoice.findOne({
      type: 'commission',
      reservation: reservation._id
    });

    if (!existingInvoice) {
      const commissionAmount = reservation.totalPrice * commissionRate;
      const invoiceCount = await Invoice.countDocuments();
      const invoiceNumber = `COMM-${String(invoiceCount + 1).padStart(6, '0')}-${new Date().getFullYear()}`;

      const invoice = await Invoice.create({
        invoiceNumber,
        user: reservation.owner._id,
        type: 'commission',
        reservation: reservation._id,
        amount: commissionAmount,
        taxRate: 0,
        taxAmount: 0,
        totalAmount: commissionAmount,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        items: [{
          description: `Commission for reservation ${reservation._id}`,
          quantity: 1,
          unitPrice: commissionAmount,
          total: commissionAmount
        }],
        notes: `Commission for completed reservation from ${reservation.startDate} to ${reservation.endDate}`
      });

      invoices.push(invoice);
    }
  }

  res.status(201).json({
    message: `Generated ${invoices.length} commission invoices`,
    invoices
  });
});

// @desc    Delete invoice
// @route   DELETE /api/invoices/:id
// @access  Private/Admin
const deleteInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);

  if (!invoice) {
    res.status(404);
    throw new Error('Invoice not found');
  }

  await invoice.remove();
  res.json({ message: 'Invoice removed' });
});

module.exports = {
  createInvoice,
  getInvoices,
  getUserInvoices,
  getInvoiceById,
  updateInvoiceStatus,
  generateCommissionInvoices,
  deleteInvoice
};
