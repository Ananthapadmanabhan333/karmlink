const express = require('express');
const router = express.Router();
const { auth, workerAuth } = require('../middleware/auth');
const Job = require('../models/Job');
const WorkerProfile = require('../models/WorkerProfile');
const User = require('../models/User');

router.post('/', auth, async (req, res) => {
  try {
    const { workerId, scheduledDate, scheduledTime, address, location, items, notes } = req.body;
    
    if (!workerId || !scheduledDate || !scheduledTime || !address || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields.'
      });
    }
    
    const worker = await User.findById(workerId);
    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found.'
      });
    }
    
    const workerProfile = await WorkerProfile.findOne({ user: workerId });
    if (!workerProfile || !workerProfile.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Worker is not available.'
      });
    }
    
    const subtotal = items.reduce((sum, item) => {
      const price = item.type === 'shirt' ? workerProfile.pricing.perShirt : 
                    item.type === 'pant' ? workerProfile.pricing.perPant : 5;
      return sum + (price * item.quantity);
    }, 0);
    
    const totalAmount = Math.max(subtotal, workerProfile.pricing.minimum);
    
    const job = new Job({
      customer: req.userId,
      worker: workerId,
      scheduledDate: new Date(scheduledDate),
      scheduledTime,
      address,
      location: location ? { coordinates: location } : undefined,
      items,
      subtotal,
      totalAmount,
      notes,
      status: 'pending'
    });
    
    await job.save();
    
    await job.populate('customer', 'name phone');
    await job.populate('worker', 'name phone');
    
    res.status(201).json({
      success: true,
      message: 'Booking created successfully.',
      data: {
        job: {
          id: job._id,
          customer: job.customer,
          worker: job.worker,
          status: job.status,
          scheduledDate: job.scheduledDate,
          scheduledTime: job.scheduledTime,
          address: job.address,
          items: job.items,
          subtotal: job.subtotal,
          totalAmount: job.totalAmount,
          createdAt: job.createdAt
        }
      }
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking.'
    });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const { role = 'customer', status, page = 1, limit = 20 } = req.query;
    
    let query;
    
    if (role === 'worker') {
      query = { worker: req.userId };
    } else {
      query = { customer: req.userId };
    }
    
    if (status) {
      if (status === 'active') {
        query.status = { $in: ['pending', 'accepted', 'in-progress'] };
      } else {
        query.status = status;
      }
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const jobs = await Job.find(query)
      .populate('customer', 'name phone avatar')
      .populate('worker', 'name phone avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Job.countDocuments(query);
    
    const formattedJobs = jobs.map(job => ({
      id: job._id,
      customer: {
        id: job.customer._id,
        name: job.customer.name,
        phone: job.customer.phone,
        avatar: job.customer.avatar
      },
      worker: {
        id: job.worker._id,
        name: job.worker.name,
        phone: job.worker.phone,
        avatar: job.worker.avatar
      },
      status: job.status,
      scheduledDate: job.scheduledDate,
      scheduledTime: job.scheduledTime,
      address: job.address,
      items: job.items,
      subtotal: job.subtotal,
      totalAmount: job.totalAmount,
      rating: job.rating,
      createdAt: job.createdAt,
      completedAt: job.completedAt
    }));
    
    res.json({
      success: true,
      data: {
        jobs: formattedJobs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get jobs.'
    });
  }
});

router.get('/requests', workerAuth, async (req, res) => {
  try {
    const { status = 'pending', page = 1, limit = 20 } = req.query;
    
    const query = { worker: req.userId };
    
    if (status === 'pending') {
      query.status = 'pending';
    } else if (status === 'active') {
      query.status = { $in: ['accepted', 'in-progress'] };
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const jobs = await Job.find(query)
      .populate('customer', 'name phone avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Job.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        jobs: jobs.map(job => ({
          id: job._id,
          customer: {
            id: job.customer._id,
            name: job.customer.name,
            phone: job.customer.phone,
            avatar: job.customer.avatar
          },
          status: job.status,
          scheduledDate: job.scheduledDate,
          scheduledTime: job.scheduledTime,
          address: job.address,
          items: job.items,
          subtotal: job.subtotal,
          totalAmount: job.totalAmount,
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
    console.error('Get requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get job requests.'
    });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('customer', 'name phone avatar')
      .populate('worker', 'name phone avatar');
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.'
      });
    }
    
    if (job.customer._id.toString() !== req.userId.toString() && 
        job.worker._id.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied.'
      });
    }
    
    res.json({
      success: true,
      data: {
        id: job._id,
        customer: {
          id: job.customer._id,
          name: job.customer.name,
          phone: job.customer.phone,
          avatar: job.customer.avatar
        },
        worker: {
          id: job.worker._id,
          name: job.worker.name,
          phone: job.worker.phone,
          avatar: job.worker.avatar
        },
        status: job.status,
        scheduledDate: job.scheduledDate,
        scheduledTime: job.scheduledTime,
        address: job.address,
        items: job.items,
        subtotal: job.subtotal,
        totalAmount: job.totalAmount,
        rating: job.rating,
        notes: job.notes,
        createdAt: job.createdAt,
        completedAt: job.completedAt
      }
    });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get job details.'
    });
  }
});

router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    
    const validTransitions = {
      pending: ['accepted', 'cancelled'],
      accepted: ['in-progress', 'cancelled'],
      'in-progress': ['completed', 'cancelled'],
      completed: [],
      cancelled: []
    };
    
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.'
      });
    }
    
    const isCustomer = job.customer.toString() === req.userId.toString();
    const isWorker = job.worker.toString() === req.userId.toString();
    
    if (!isCustomer && !isWorker) {
      return res.status(403).json({
        success: false,
        message: 'Access denied.'
      });
    }
    
    if (status === 'cancelled') {
      if (isCustomer) {
        job.cancelledBy = req.userId;
        job.cancelledAt = new Date();
        job.cancellationReason = req.body.reason || 'Cancelled by customer';
      } else {
        job.cancelledBy = req.userId;
        job.cancelledAt = new Date();
        job.cancellationReason = req.body.reason || 'Cancelled by worker';
      }
    }
    
    if (!validTransitions[job.status].includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot transition from ${job.status} to ${status}.`
      });
    }
    
    job.status = status;
    
    if (status === 'completed') {
      job.completedAt = new Date();
      
      await WorkerProfile.findOneAndUpdate(
        { user: job.worker },
        {
          $inc: { 
            jobsCompleted: 1,
            totalEarnings: job.totalAmount
          },
          $set: { lastActiveDate: new Date() }
        }
      );
      
      const workerProfile = await WorkerProfile.findOne({ user: job.worker });
      if (workerProfile) {
        workerProfile.updateActivity();
        workerProfile.calculateWorkScore();
        await workerProfile.save();
      }
    }
    
    await job.save();
    
    await job.populate('customer', 'name phone avatar');
    await job.populate('worker', 'name phone avatar');
    
    res.json({
      success: true,
      message: `Job ${status} successfully.`,
      data: {
        job: {
          id: job._id,
          status: job.status,
          completedAt: job.completedAt,
          customer: job.customer,
          worker: job.worker
        }
      }
    });
  } catch (error) {
    console.error('Update job status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update job status.'
    });
  }
});

router.post('/:id/rate', auth, async (req, res) => {
  try {
    const { stars, feedback } = req.body;
    
    if (!stars || stars < 1 || stars > 5) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a rating between 1 and 5.'
      });
    }
    
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.'
      });
    }
    
    if (job.customer.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only customers can rate jobs.'
      });
    }
    
    if (job.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only rate completed jobs.'
      });
    }
    
    if (job.rating && job.rating.stars) {
      return res.status(400).json({
        success: false,
        message: 'Job already rated.'
      });
    }
    
    job.rating = { stars, feedback };
    await job.save();
    
    const allRatings = await Job.find({
      worker: job.worker,
      status: 'completed',
      'rating.stars': { $exists: true }
    }).select('rating.stars');
    
    const totalStars = allRatings.reduce((sum, j) => sum + j.rating.stars, 0);
    const avgRating = totalStars / allRatings.length;
    
    await WorkerProfile.findOneAndUpdate(
      { user: job.worker },
      {
        'rating.average': Math.round(avgRating * 10) / 10,
        'rating.count': allRatings.length
      }
    );
    
    const workerProfile = await WorkerProfile.findOne({ user: job.worker });
    if (workerProfile) {
      workerProfile.calculateWorkScore();
      await workerProfile.save();
    }
    
    res.json({
      success: true,
      message: 'Rating submitted successfully.',
      data: {
        rating: {
          stars,
          feedback
        }
      }
    });
  } catch (error) {
    console.error('Rate job error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit rating.'
    });
  }
});

module.exports = router;
