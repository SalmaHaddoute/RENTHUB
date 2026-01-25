const mongoose = require('mongoose');

const reservationSchema = mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Listing',
    },
    renter: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    totalPrice: {
      type: Number,
      required: true,
    },
    totalDays: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'confirmed', 'rejected', 'completed', 'cancelled'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'pending',
    },
    // Insurance and contract
    insurance: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Insurance',
    },
    digitalContract: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DigitalContract',
    },
    // Performance tracking
    performanceMetrics: {
      responseTime: Number, // in hours
      bookingToStart: Number, // days between booking and start
      totalCommunication: Number, // number of messages
    },
    // Loyalty points earned
    loyaltyPointsEarned: {
      type: Number,
      default: 0,
    },
    // Promo code used
    promoCode: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PromoCode',
    },
    discountApplied: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Reservation = mongoose.model('Reservation', reservationSchema);

module.exports = Reservation;
