const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const users = require('./data/users');
const listings = require('./data/listings');
const User = require('./models/User');
const Listing = require('./models/Listing');
const Reservation = require('./models/Reservation');
const connectDB = require('./config/db');

dotenv.config();

connectDB();

const importData = async () => {
  try {
    // Clear existing data
    await Reservation.deleteMany();
    await Listing.deleteMany();
    await User.deleteMany();

    console.log('Data Destroyed...');

    // Create Users with hashed passwords
    // Note: insertMany does NOT trigger pre-save middleware, so we must hash passwords here
    const salt = await bcrypt.genSalt(10);
    const usersWithHashedPasswords = await Promise.all(
      users.map(async (user) => {
        const hashedPassword = await bcrypt.hash(user.password, salt);
        return { ...user, password: hashedPassword };
      })
    );

    const createdUsers = await User.insertMany(usersWithHashedPasswords);
    
    // Find the owner user (role: 'loueur') or admin to assign listings to
    const adminUser = createdUsers.find((user) => user.role === 'admin');
    const ownerUser = createdUsers.find((user) => user.role === 'loueur');
    
    // Use ownerUser for listings, fallback to adminUser
    const listingOwner = ownerUser || adminUser;

    const sampleListings = listings.map((listing) => {
      return { ...listing, owner: listingOwner._id };
    });

    await Listing.insertMany(sampleListings);

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await Reservation.deleteMany();
    await Listing.deleteMany();
    await User.deleteMany();

    console.log('Data Destroyed!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
