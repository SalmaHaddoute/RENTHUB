const users = [
  {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@renthub.com',
    password: 'password123',
    role: 'admin',
    isAdmin: true,
    verified: true,
  },
  {
    firstName: 'John',
    lastName: 'Doe',
    email: 'owner@renthub.com',
    password: 'password123',
    role: 'loueur',
    verified: true,
  },
  {
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'renter@renthub.com',
    password: 'password123',
    role: 'locataire',
    verified: true,
  },
];

module.exports = users;
