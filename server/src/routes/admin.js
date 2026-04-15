const express = require('express');
const router = express.Router();
const { adminAuth } = require('../middleware/auth');
const User = require('../models/User');
const WorkerProfile = require('../models/WorkerProfile');
const Job = require('../models/Job');

router.get('/dashboard', adminAuth, async (req, res) => {
  try {
    const [
      totalWorkers,
      verifiedWorkers,
      activeWorkers,
      totalCustomers,
      totalJobs,
      completedJobs,
      pendingJobs,
      recentJobs
    ] = await Promise.all([
      WorkerProfile.countDocuments(),
      WorkerProfile.countDocuments({ isVerified: true }),
      WorkerProfile.countDocuments({ isActive: true }),
      User.countDocuments({ role: 'customer' }),
      Job.countDocuments(),
      Job.countDocuments({ status: 'completed' }),
      Job.countDocuments({ status: 'pending' }),
      Job.find()
        .populate('customer', 'name phone')
        .populate('worker', 'name phone')
        .sort({ createdAt: -1 })
        .limit(10)
    ]);
    
    const totalRevenue = await Job.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    
    const thisWeekJobs = await Job.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    });
    
    const thisWeekRevenue = await Job.aggregate([
      { 
        $match: { 
          status: 'completed',
          completedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        }
      },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    
    res.json({
      success: true,
      data: {
        workers: {
          total: totalWorkers,
          verified: verifiedWorkers,
          active: activeWorkers
        },
        customers: {
          total: totalCustomers
        },
        jobs: {
          total: totalJobs,
          completed: completedJobs,
          pending: pendingJobs,
          thisWeek: thisWeekJobs
        },
        revenue: {
          total: totalRevenue[0]?.total || 0,
          thisWeek: thisWeekRevenue[0]?.total || 0
        },
        recentJobs: recentJobs.map(job => ({
          id: job._id,
          customer: job.customer.name,
          worker: job.worker.name,
          status: job.status,
          amount: job.totalAmount,
          createdAt: job.createdAt
        }))
      }
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data.'
    });
  }
});

router.get('/workers', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, verified, active, search, sortBy = 'createdAt' } = req.query;
    
    const query = {};
    
    if (verified !== undefined) query.isVerified = verified === 'true';
    if (active !== undefined) query.isActive = active === 'true';
    if (search) {
      query.$or = [
        { 'location.city': { $regex: search, $options: 'i' } },
        { 'location.locality': { $regex: search, $options: 'i' } }
      ];
    }
    
    const sortOption = {};
    sortOption[sortBy] = sortBy === 'workScore' || sortBy === 'rating.average' ? -1 : -1;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const workers = await WorkerProfile.find(query)
      .populate('user', 'name phone avatar createdAt')
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await WorkerProfile.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        workers: workers.map(w => ({
          id: w._id,
          userId: w.user._id,
          name: w.user.name,
          phone: w.user.phone,
          avatar: w.user.avatar,
          serviceType: w.serviceType,
          location: w.location,
          workScore: w.workScore,
          jobsCompleted: w.jobsCompleted,
          totalEarnings: w.totalEarnings,
          rating: w.rating,
          isVerified: w.isVerified,
          isActive: w.isActive,
          memberSince: w.user.createdAt
        })),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Admin get workers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get workers.'
    });
  }
});

router.put('/workers/:id', adminAuth, async (req, res) => {
  try {
    const { isVerified, isActive } = req.body;
    
    const workerProfile = await WorkerProfile.findById(req.params.id);
    
    if (!workerProfile) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found.'
      });
    }
    
    if (isVerified !== undefined) workerProfile.isVerified = isVerified;
    if (isActive !== undefined) workerProfile.isActive = isActive;
    
    await workerProfile.save();
    
    res.json({
      success: true,
      message: 'Worker updated successfully.',
      data: {
        id: workerProfile._id,
        isVerified: workerProfile.isVerified,
        isActive: workerProfile.isActive
      }
    });
  } catch (error) {
    console.error('Admin update worker error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update worker.'
    });
  }
});

router.get('/jobs', adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, date } = req.query;
    
    const query = {};
    
    if (status) query.status = status;
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.scheduledDate = { $gte: startOfDay, $lte: endOfDay };
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const jobs = await Job.find(query)
      .populate('customer', 'name phone')
      .populate('worker', 'name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Job.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        jobs: jobs.map(job => ({
          id: job._id,
          customer: { name: job.customer.name, phone: job.customer.phone },
          worker: { name: job.worker.name, phone: job.worker.phone },
          status: job.status,
          scheduledDate: job.scheduledDate,
          scheduledTime: job.scheduledTime,
          address: job.address,
          items: job.items,
          totalAmount: job.totalAmount,
          rating: job.rating,
          createdAt: job.createdAt
        })),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Admin get jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get jobs.'
    });
  }
});

router.get('/analytics', adminAuth, async (req, res) => {
  try {
    const { period = '30d' } = req.query;
    
    let days;
    if (period === '7d') days = 7;
    else if (period === '30d') days = 30;
    else if (period === '90d') days = 90;
    else days = 30;
    
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    const dailyStats = await Job.aggregate([
      { 
        $match: { 
          createdAt: { $gte: startDate },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
          jobs: { $sum: 1 },
          revenue: { $sum: '$totalAmount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    const serviceBreakdown = await Job.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: startDate } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.type',
          count: { $sum: '$items.quantity' }
        }
      }
    ]);
    
    const topWorkers = await Job.aggregate([
      { $match: { status: 'completed', createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$worker',
          jobsCount: { $sum: 1 },
          totalEarnings: { $sum: '$totalAmount' }
        }
      },
      { $sort: { totalEarnings: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          name: '$user.name',
          phone: '$user.phone',
          jobsCount: 1,
          totalEarnings: 1
        }
      }
    ]);
    
    res.json({
      success: true,
      data: {
        period,
        dailyStats,
        serviceBreakdown: serviceBreakdown.map(s => ({
          type: s._id,
          count: s.count
        })),
        topWorkers
      }
    });
  } catch (error) {
    console.error('Admin analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get analytics.'
    });
  }
});

module.exports = router;
