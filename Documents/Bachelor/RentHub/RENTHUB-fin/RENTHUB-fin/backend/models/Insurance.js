const mongoose = require('mongoose');

const insuranceSchema = mongoose.Schema(
  {
    policyNumber: {
      type: String,
      required: true,
      unique: true,
    },
    reservation: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Reservation',
    },
    type: {
      type: String,
      enum: ['basic', 'premium', 'comprehensive'],
      required: true,
    },
    provider: {
      type: String,
      required: true,
    },
    coverageAmount: {
      type: Number,
      required: true,
    },
    premium: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'EUR',
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'expired', 'claimed', 'cancelled'],
      default: 'pending',
    },
    coverageDetails: {
      theft: {
        type: Boolean,
        default: false,
      },
      damage: {
        type: Boolean,
        default: false,
      },
      liability: {
        type: Boolean,
        default: false,
      },
      cancellation: {
        type: Boolean,
        default: false,
      },
    },
    deductible: {
      type: Number,
      default: 0,
    },
    claims: [{
      claimNumber: String,
      description: String,
      amount: Number,
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'settled'],
        default: 'pending',
      },
      filedAt: {
        type: Date,
        default: Date.now,
      },
      resolvedAt: Date,
    }],
    documents: [{
      type: String, // URLs to insurance documents
    }],
    purchasedBy: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

const Insurance = mongoose.model('Insurance', insuranceSchema);

module.exports = Insurance;
