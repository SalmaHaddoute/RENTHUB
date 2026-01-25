const mongoose = require('mongoose');

const referralSchema = mongoose.Schema(
  {
    referrer: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    referred: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    referralCode: {
      type: String,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'rewarded'],
      default: 'pending',
    },
    rewardAmount: {
      type: Number,
      default: 0,
    },
    rewardType: {
      type: String,
      enum: ['credits', 'percentage', 'fixed'],
      default: 'credits',
    },
    completedAt: {
      type: Date,
    },
    rewardedAt: {
      type: Date,
    },
    // Condition for referral to be considered complete
    completionCondition: {
      type: String,
      enum: ['signup', 'first_reservation', 'first_listing'],
      default: 'first_reservation',
    },
  },
  {
    timestamps: true,
  }
);

const Referral = mongoose.model('Referral', referralSchema);

module.exports = Referral;
