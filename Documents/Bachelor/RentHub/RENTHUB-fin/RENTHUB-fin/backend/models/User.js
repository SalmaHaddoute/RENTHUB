const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['locataire', 'loueur', 'admin'],
      default: 'locataire',
    },
    phoneNumber: {
      type: String,
    },
    avatar: {
      type: String,
      default: '',
    },
    isAdmin: {
      type: Boolean,
      required: true,
      default: false,
    },
    // Public profile fields
    rating: {
      type: Number,
      default: 0,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    memberSince: {
      type: Date,
      default: Date.now,
    },
    responseTime: {
      type: String, // e.g., "< 2 hours"
      default: "N/A",
    },
    favorites: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing'
    }],
    // Loyalty program
    loyaltyProgram: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LoyaltyProgram',
    },
    // Referral system
    referralCode: {
      type: String,
      unique: true,
      sparse: true, // Permet plusieurs valeurs null
    },
    referredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    // Location for GPS features
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0],
      },
      address: String,
      city: String,
      country: String,
    },
    // Preferences
    preferences: {
      notifications: {
        email: { type: Boolean, default: true },
        sms: { type: Boolean, default: false },
        push: { type: Boolean, default: true },
      },
      language: {
        type: String,
        default: 'fr',
      },
      currency: {
        type: String,
        default: 'EUR',
      },
    },
    // Insurance preferences
    insuranceOptIn: {
      type: Boolean,
      default: false,
    },
    // Voice search enabled
    voiceSearchEnabled: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Encrypt password using bcrypt
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', userSchema);

module.exports = User;
