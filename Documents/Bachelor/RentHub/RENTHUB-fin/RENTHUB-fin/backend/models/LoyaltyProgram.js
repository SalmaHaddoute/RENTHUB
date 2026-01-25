const mongoose = require('mongoose');

const loyaltyProgramSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    points: {
      type: Number,
      default: 0,
    },
    tier: {
      type: String,
      enum: ['bronze', 'silver', 'gold', 'platinum'],
      default: 'bronze',
    },
    totalReservations: {
      type: Number,
      default: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
    },
    rewards: [{
      type: {
        type: String,
        enum: ['points', 'discount', 'free_reservation'],
        required: true,
      },
      value: {
        type: Number,
        required: true,
      },
      description: String,
      earnedFrom: {
        type: String,
        enum: ['reservation', 'review', 'referral', 'signup'],
        required: true,
      },
      relatedReservation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Reservation',
      },
      expiresAt: {
        type: Date,
      },
      isUsed: {
        type: Boolean,
        default: false,
      },
      usedAt: Date,
    }],
    milestones: [{
      type: String,
      description: String,
      points: Number,
      achievedAt: Date,
    }],
    referralCount: {
      type: Number,
      default: 0,
    },
    nextTierPoints: {
      type: Number,
      default: 100, // Points needed for next tier
    },
  },
  {
    timestamps: true,
  }
);

const LoyaltyProgram = mongoose.model('LoyaltyProgram', loyaltyProgramSchema);

module.exports = LoyaltyProgram;
