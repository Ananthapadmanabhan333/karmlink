const express = require('express');
const router = express.Router();
const { auth, workerAuth, optionalAuth } = require('../middleware/auth');
const WorkerProfile = require('../models/WorkerProfile');
const Job = require('../models/Job');
const User = require('../models/User');

router.post('/profile', auth, async (req, res) => {
  try {
    const { name, role } = req.body;
    
    if (name) {
      await User.findByIdAndUpdate(req.userId, { name });
    }
    
    if (role === 'worker') {
      const existing = await WorkerProfile.findOne({ user: req.userId });
      if (!existing) {
        const workerProfile = new WorkerProfile({
          user: req.userId,
          serviceType: 'ironing'
        });
        await workerProfile.save();
      }
      
      await User.findByIdAndUpdate(req.userId, { role: 'worker' });
    }
    
    const user = await User.findById(req.userId);
    let workerProfile = null;
    
    if (user.role === 'worker') {
      workerProfile = await WorkerProfile.findOne({ user: req.userId });
    }
    
    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          phone: user.phone,
          name: user.name,
          role: user.role,
          avatar: user.avatar
        },
        workerProfile
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile.'
    });
  }
});

router.put('/profile', auth, async (req, res) => {
  try {
    const updates = req.body;
    const allowedUpdates = ['name', 'avatar'];
    const userUpdates = {};
    
    const workerUpdates = {};
    
    if (updates.name) userUpdates.name = updates.name;
    if (updates.avatar) userUpdates.avatar = updates.avatar;
    
    if (updates.serviceType) workerUpdates.serviceType = updates.serviceType;
    if (updates.location) workerUpdates.location = updates.location;
    if (updates.pricing) workerUpdates.pricing = updates.pricing;
    if (updates.availability) workerUpdates.availability = updates.availability;
    
    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(req.userId, userUpdates);
    }
    
    if (Object.keys(workerUpdates).length > 0) {
      await WorkerProfile.findOneAndUpdate(
        { user: req.userId },
        workerUpdates,
        { new: true, runValidators: true }
      );
    }
    
    const user = await User.findById(req.userId);
    const workerProfile = await WorkerProfile.findOne({ user: req.userId });
    
    res.json({
      success: true,
      message: 'Profile updated successfully.',
      data: {
        user: {
          id: user._id,
          phone: user.phone,
          name: user.name,
          role: user.role,
          avatar: user.avatar
        },
        workerProfile
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile.'
    });
  }
});

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    let workerProfile = null;
    
    if (user.role === 'worker') {
      workerProfile = await WorkerProfile.findOne({ user: req.userId });
    }
    
    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          phone: user.phone,
          name: user.name,
          role: user.role,
          avatar: user.avatar
        },
        workerProfile
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile.'
    });
  }
});

router.get('/worker-profile', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      city,
      serviceType,
      minRating,
      sortBy = 'workScore',
      lat,
      lng,
      radius = 10
    } = req.query;
    
    const query = { isActive: true };
    
    if (city) query['location.city'] = { $regex: city, $options: 'i' };
    if (serviceType) query.serviceType = { $in: [serviceType, 'both'] };
    if (minRating) query['rating.average'] = { $gte: parseFloat(minRating) };
    
    let sortOption = {};
    if (sortBy === 'workScore') sortOption = { workScore: -1 };
    else if (sortBy === 'rating') sortOption = { 'rating.average': -1 };
    else if (sortBy === 'earnings') sortOption = { totalEarnings: -1 };
    else sortOption = { createdAt: -1 };
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    let workers;
    
    if (lat && lng) {
      workers = await WorkerProfile.find({
        ...query,
        'location.coordinates': {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [parseFloat(lng), parseFloat(lat)]
            },
            $maxDistance: parseInt(radius) * 1000
          }
        }
      })
        .populate('user', 'name phone avatar')
        .sort(sortOption)
        .skip(skip)
        .limit(parseInt(limit));
    } else {
      workers = await WorkerProfile.find(query)
        .populate('user', 'name phone avatar')
        .sort(sortOption)
        .skip(skip)
        .limit(parseInt(limit));
    }
    
    const total = await WorkerProfile.countDocuments(query);
    
    const formattedWorkers = workers.map(w => ({
      id: w._id,
      userId: w.user._id,
      name: w.user.name || 'Worker',
      phone: w.user.phone,
      avatar: w.user.avatar,
      serviceType: w.serviceType,
      location: {
        city: w.location.city,
        locality: w.location.locality,
        address: w.location.address
      },
      pricing: w.pricing,
      workScore: w.workScore,
      jobsCompleted: w.jobsCompleted,
      rating: w.rating,
      isVerified: w.isVerified,
      distance: w._doc.distance ? (w._doc.distance / 1000).toFixed(1) + ' km' : null
    }));
    
    res.json({
      success: true,
      data: {
        workers: formattedWorkers,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Get workers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get workers.'
    });
  }
});

router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const workerProfile = await WorkerProfile.findById(req.params.id)
      .populate('user', 'name phone avatar createdAt');
    
    if (!workerProfile) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found.'
      });
    }
    
    const recentJobs = await Job.find({
      worker: workerProfile.user._id,
      status: 'completed'
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('createdAt rating');
    
    res.json({
      success: true,
      data: {
        id: workerProfile._id,
        userId: workerProfile.user._id,
        name: workerProfile.user.name || 'Worker',
        phone: workerProfile.user.phone,
        avatar: workerProfile.user.avatar,
        serviceType: workerProfile.serviceType,
        location: workerProfile.location,
        pricing: workerProfile.pricing,
        workScore: workerProfile.workScore,
        jobsCompleted: workerProfile.jobsCompleted,
        totalEarnings: workerProfile.totalEarnings,
        rating: workerProfile.rating,
        isVerified: workerProfile.isVerified,
        availability: workerProfile.availability,
        memberSince: workerProfile.user.createdAt,
        recentJobs
      }
    });
  } catch (error) {
    console.error('Get worker error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get worker details.'
    });
  }
});

router.get('/earnings/summary', workerAuth, async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    
    const now = new Date();
    let startDate;
    
    if (period === 'today') {
      startDate = new Date(now.setHours(0, 0, 0, 0));
    } else if (period === 'week') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === 'month') {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
    
    const jobs = await Job.find({
      worker: req.userId,
      status: 'completed',
      completedAt: { $gte: startDate }
    });
    
    const totalEarnings = jobs.reduce((sum, job) => sum + job.totalAmount, 0);
    const jobCount = jobs.length;
    const averagePerJob = jobCount > 0 ? totalEarnings / jobCount : 0;
    
    const dailyEarnings = {};
    jobs.forEach(job => {
      const date = job.completedAt.toISOString().split('T')[0];
      dailyEarnings[date] = (dailyEarnings[date] || 0) + job.totalAmount;
    });
    
    res.json({
      success: true,
      data: {
        period,
        totalEarnings,
        jobCount,
        averagePerJob,
        dailyEarnings,
        currentScore: req.worker.workScore,
        jobsCompleted: req.worker.jobsCompleted,
        rating: req.worker.rating
      }
    });
  } catch (error) {
    console.error('Get earnings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get earnings.'
    });
  }
});

module.exports = router;
