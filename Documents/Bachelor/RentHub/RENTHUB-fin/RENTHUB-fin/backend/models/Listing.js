const mongoose = require('mongoose');

const listingSchema = mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      default: 0,
    },
    deposit: {
      type: Number,
      required: true,
      default: 0,
    },
    location: {
      type: String, // City/Area
      required: true,
    },
    address: {
      type: String, // Full address
    },
    images: [
      {
        type: String,
      },
    ],
    features: [
      {
        type: String,
      },
    ],
    rules: [
      {
        type: String,
      },
    ],
    availability: {
      minDays: { type: Number, default: 1 },
      maxDays: { type: Number, default: 30 },
    },
    options: {
      delivery: { type: Boolean, default: false },
      insurance: { type: Boolean, default: false },
      instantBooking: { type: Boolean, default: false },
    },
    status: {
      type: String,
      enum: ['published', 'draft', 'unavailable', 'rented'],
      default: 'published',
    },
    rating: {
      type: Number,
      default: 0,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Listing = mongoose.model('Listing', listingSchema);

module.exports = Listing;
