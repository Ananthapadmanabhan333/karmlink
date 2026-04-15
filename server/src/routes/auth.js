const express = require('express');
const router = express.Router();
const { requestOTP, verifyOTP } = require('../utils/otp');
const { generateToken } = require('../utils/jwt');
const User = require('../models/User');
const WorkerProfile = require('../models/WorkerProfile');

router.post('/request-otp', async (req, res) => {
  try {
    const { phone } = req.body;
    
    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required.'
      });
    }
    
    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit Indian phone number.'
      });
    }
    
    const otp = requestOTP(phone);
    
    console.log(`[DEV] OTP for ${phone}: ${otp}`);
    
    res.json({
      success: true,
      message: 'OTP sent successfully.',
      otp: process.env.NODE_ENV === 'development' ? otp : undefined,
      devMode: process.env.NODE_ENV === 'development'
    });
  } catch (error) {
    console.error('Request OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP. Please try again.'
    });
  }
});

router.post('/verify-otp', async (req, res) => {
  try {
    const { phone, otp } = req.body;
    
    if (!phone || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Phone number and OTP are required.'
      });
    }
    
    const verification = verifyOTP(phone, otp);
    
    if (!verification.valid) {
      return res.status(400).json({
        success: false,
        message: verification.message
      });
    }
    
    let user = await User.findOne({ phone });
    let isNewUser = false;
    
    if (!user) {
      isNewUser = true;
      user = new User({
        phone,
        role: 'customer'
      });
      await user.save();
    }
    
    const token = generateToken(user._id);
    
    let workerProfile = null;
    if (user.role === 'worker') {
      workerProfile = await WorkerProfile.findOne({ user: user._id });
    }
    
    res.json({
      success: true,
      message: isNewUser ? 'Registration successful.' : 'Login successful.',
      data: {
        token,
        user: {
          id: user._id,
          phone: user.phone,
          name: user.name,
          role: user.role,
          avatar: user.avatar
        },
        isNewUser,
        hasWorkerProfile: !!workerProfile
      }
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Verification failed. Please try again.'
    });
  }
});

router.post('/refresh-token', async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token is required.'
      });
    }
    
    const { generateRefreshToken: genRefresh, verifyToken } = require('../utils/jwt');
    const decoded = verifyToken(token);
    
    if (decoded.type !== 'refresh') {
      return res.status(400).json({
        success: false,
        message: 'Invalid refresh token.'
      });
    }
    
    const newToken = generateToken(decoded.userId);
    
    res.json({
      success: true,
      data: { token: newToken }
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid token.'
    });
  }
});

module.exports = router;
