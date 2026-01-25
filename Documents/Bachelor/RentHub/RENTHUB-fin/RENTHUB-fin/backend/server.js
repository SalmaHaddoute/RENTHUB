const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const userRoutes = require('./routes/userRoutes');
const listingRoutes = require('./routes/listingRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const adminMessageRoutes = require('./routes/adminMessageRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const promoCodeRoutes = require('./routes/promoCodeRoutes');
const referralRoutes = require('./routes/referralRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');
const digitalContractRoutes = require('./routes/digitalContractRoutes');
const insuranceRoutes = require('./routes/insuranceRoutes');
const loyaltyRoutes = require('./routes/loyaltyRoutes');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Basic route
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Routes
app.use('/api/users', userRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminMessageRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/promocodes', promoCodeRoutes);
app.use('/api/referrals', referralRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/contracts', digitalContractRoutes);
app.use('/api/insurance', insuranceRoutes);
app.use('/api/loyalty', loyaltyRoutes);

// Error Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
