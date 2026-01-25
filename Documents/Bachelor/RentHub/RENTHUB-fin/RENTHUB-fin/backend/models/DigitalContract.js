const mongoose = require('mongoose');

const digitalContractSchema = mongoose.Schema(
  {
    reservation: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Reservation',
    },
    contractNumber: {
      type: String,
      required: true,
      unique: true,
    },
    template: {
      type: String,
      enum: ['standard', 'premium', 'insurance_basic', 'insurance_full'],
      required: true,
    },
    terms: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['draft', 'pending_signature', 'signed', 'active', 'completed', 'cancelled'],
      default: 'draft',
    },
    signatures: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
      },
      role: {
        type: String,
        enum: ['owner', 'renter', 'witness'],
        required: true,
      },
      signature: {
        type: String, // Base64 encoded signature
        required: true,
      },
      signedAt: {
        type: Date,
        default: Date.now,
      },
      ipAddress: {
        type: String,
      },
      userAgent: {
        type: String,
      },
    }],
    insurance: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Insurance',
    },
    specialConditions: [{
      type: String,
    }],
    attachments: [{
      filename: String,
      url: String,
      uploadedAt: {
        type: Date,
        default: Date.now,
      },
    }],
    pdfUrl: {
      type: String,
    },
    expiresAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const DigitalContract = mongoose.model('DigitalContract', digitalContractSchema);

module.exports = DigitalContract;
