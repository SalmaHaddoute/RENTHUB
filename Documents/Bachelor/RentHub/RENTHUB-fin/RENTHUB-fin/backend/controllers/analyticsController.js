const asyncHandler = require('express-async-handler');
const Reservation = require('../models/Reservation');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Invoice = require('../models/Invoice');

// @desc    Get heatmap data for geographic usage
// @route   GET /api/analytics/heatmap
// @access  Private/Admin
const getHeatmapData = asyncHandler(async (req, res) => {
  const reservations = await Reservation.aggregate([
    {
      $lookup: {
        from: 'listings',
        localField: 'listing',
        foreignField: '_id',
        as: 'listing'
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: 'renter',
        foreignField: '_id',
        as: 'renter'
      }
    },
    {
      $match: {
        status: { $in: ['completed', 'confirmed'] }
      }
    },
    {
      $group: {
        _id: '$listing.location',
        count: { $sum: 1 },
        totalRevenue: { $sum: '$totalPrice' }
      }
    }
  ]);

  res.json(reservations);
});

// @desc    Get usage statistics by region
// @route   GET /api/analytics/regions
// @access  Private/Admin
const getRegionStats = asyncHandler(async (req, res) => {
  const { period = 'month' } = req.query;
  
  let groupFormat;
  switch (period) {
    case 'day':
      groupFormat = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
      break;
    case 'week':
      groupFormat = { $dateToString: { format: "%Y-W%U", date: "$createdAt" } };
      break;
    case 'month':
      groupFormat = { $dateToString: { format: "%Y-%m", date: "$createdAt" } };
      break;
    default:
      groupFormat = { $dateToString: { format: "%Y-%m", date: "$createdAt" } };
  }

  const regionStats = await Reservation.aggregate([
    {
      $lookup: {
        from: 'listings',
        localField: 'listing',
        foreignField: '_id',
        as: 'listing'
      }
    },
    {
      $match: {
        status: { $in: ['completed', 'confirmed'] }
      }
    },
    {
      $group: {
        _id: {
          region: '$listing.location',
          period: groupFormat
        },
        reservations: { $sum: 1 },
        revenue: { $sum: '$totalPrice' },
        averagePrice: { $avg: '$totalPrice' }
      }
    },
    {
      $sort: { '_id.period': 1 }
    }
  ]);

  res.json(regionStats);
});

// @desc    Get commission calculations
// @route   GET /api/analytics/commissions
// @access  Private/Admin
const getCommissionData = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  
  const matchStage = {
    status: 'completed'
  };
  
  if (startDate && endDate) {
    matchStage.createdAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    };
  }

  const commissionData = await Reservation.aggregate([
    {
      $match: matchStage
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalPrice' },
        totalReservations: { $sum: 1 },
        averageRevenue: { $avg: '$totalPrice' },
        // Assuming 10% commission rate
        totalCommission: { $sum: { $multiply: ['$totalPrice', 0.1] } }
      }
    }
  ]);

  const monthlyCommissions = await Reservation.aggregate([
    {
      $match: matchStage
    },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
        revenue: { $sum: '$totalPrice' },
        commission: { $sum: { $multiply: ['$totalPrice', 0.1] } },
        reservations: { $sum: 1 }
      }
    },
    {
      $sort: { '_id': 1 }
    }
  ]);

  res.json({
    summary: commissionData[0] || { totalRevenue: 0, totalReservations: 0, averageRevenue: 0, totalCommission: 0 },
    monthly: monthlyCommissions
  });
});

// @desc    Generate automated reports
// @route   GET /api/analytics/reports
// @access  Private/Admin
const generateReports = asyncHandler(async (req, res) => {
  const { type = 'weekly', format = 'json' } = req.query;
  
  let startDate = new Date();
  let endDate = new Date();
  
  switch (type) {
    case 'daily':
      startDate.setDate(startDate.getDate() - 1);
      break;
    case 'weekly':
      startDate.setDate(startDate.getDate() - 7);
      break;
    case 'monthly':
      startDate.setMonth(startDate.getMonth() - 1);
      break;
    default:
      startDate.setDate(startDate.getDate() - 7);
  }

  const reportData = {
    period: type,
    startDate,
    endDate,
    users: {
      total: await User.countDocuments(),
      new: await User.countDocuments({ createdAt: { $gte: startDate } }),
      active: await User.countDocuments({ 
        updatedAt: { $gte: startDate },
        role: { $in: ['loueur', 'locataire'] }
      })
    },
    listings: {
      total: await Listing.countDocuments(),
      new: await Listing.countDocuments({ createdAt: { $gte: startDate } }),
      active: await Listing.countDocuments({ status: 'active' })
    },
    reservations: {
      total: await Reservation.countDocuments({ createdAt: { $gte: startDate } }),
      completed: await Reservation.countDocuments({ 
        status: 'completed',
        createdAt: { $gte: startDate }
      }),
      revenue: await Reservation.aggregate([
        { $match: { status: 'completed', createdAt: { $gte: startDate } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } }
      ])
    },
    commissions: await Reservation.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: startDate } } },
      { $group: { _id: null, total: { $sum: { $multiply: ['$totalPrice', 0.1] } } } }
    ])
  };

  // Format revenue and commissions
  reportData.reservations.revenue = reportData.reservations.revenue[0]?.total || 0;
  reportData.commissions = reportData.commissions[0]?.total || 0;

  if (format === 'csv') {
    // Convert to CSV format (simplified)
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=report_${type}_${Date.now()}.csv`);
    return res.send(convertToCSV(reportData));
  }

  res.json(reportData);
});

// Helper function to convert to CSV
const convertToCSV = (data) => {
  // Simplified CSV conversion - in production, use a proper CSV library
  return `Metric,Value\nTotal Users,${data.users.total}\nNew Users,${data.users.new}\nActive Users,${data.users.active}\nTotal Listings,${data.listings.total}\nNew Listings,${data.listings.new}\nActive Listings,${data.listings.active}\nTotal Reservations,${data.reservations.total}\nCompleted Reservations,${data.reservations.completed}\nRevenue,${data.reservations.revenue}\nCommissions,${data.commissions}`;
};

module.exports = {
  getHeatmapData,
  getRegionStats,
  getCommissionData,
  generateReports
};
