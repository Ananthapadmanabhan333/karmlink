const mongoose = require('mongoose');

const workerProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  serviceType: {
    type: String,
    enum: ['ironing', 'laundry', 'dry-cleaning', 'both'],
    default: 'ironing'
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      default: [0, 0]
    },
    address: {
      type: String,
      default: ''
    },
    city: {
      type: String,
      default: ''
    },
    locality: {
      type: String,
      default: ''
    }
  },
  pricing: {
    perShirt: {
      type: Number,
      default: 8,
      min: 0
    },
    perPant: {
      type: Number,
      default: 10,
      min: 0
    },
    minimum: {
      type: Number,
      default: 50,
      min: 0
    }
  },
  workScore: {
    type: Number,
    default: 0,
    min: 0
  },
  jobsCompleted: {
    type: Number,
    default: 0
  },
  totalEarnings: {
    type: Number,
    default: 0
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  activeDays: [{
    type: Number,
    enum: [0, 1, 2, 3, 4, 5, 6]
  }],
  lastActiveDate: {
    type: Date,
    default: null
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  availability: {
    monday: { enabled: { type: Boolean, default: true }, start: { type: String, default: '09:00' }, end: { type: String, default: '20:00' } },
    tuesday: { enabled: { type: Boolean, default: true }, start: { type: String, default: '09:00' }, end: { type: String, default: '20:00' } },
    wednesday: { enabled: { type: Boolean, default: true }, start: { type: String, default: '09:00' }, end: { type: String, default: '20:00' } },
    thursday: { enabled: { type: Boolean, default: true }, start: { type: String, default: '09:00' }, end: { type: String, default: '20:00' } },
    friday: { enabled: { type: Boolean, default: true }, start: { type: String, default: '09:00' }, end: { type: String, default: '20:00' } },
    saturday: { enabled: { type: Boolean, default: true }, start: { type: String, default: '09:00' }, end: { type: String, default: '20:00' } },
    sunday: { enabled: { type: Boolean, default: true }, start: { type: String, default: '10:00' }, end: { type: String, default: '18:00' } }
  }
}, {
  timestamps: true
});

workerProfileSchema.index({ 'location.coordinates': '2dsphere' });
workerProfileSchema.index({ city: 1 });
workerProfileSchema.index({ serviceType: 1 });
workerProfileSchema.index({ workScore: -1 });
workerProfileSchema.index({ 'rating.average': -1 });

workerProfileSchema.methods.calculateWorkScore = function() {
  const jobsScore = this.jobsCompleted * 2;
  const ratingScore = (this.rating.average * 5) || 0;
  
  let consistencyBonus = 0;
  const today = new Date();
  const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  if (this.lastActiveDate) {
    const daysActive = this.activeDays.filter(day => {
      const dayDate = new Date(this.lastActiveDate);
      dayDate.setDate(dayDate.getDate() - day);
      return dayDate >= sevenDaysAgo;
    }).length;
    
    if (daysActive >= 7) {
      consistencyBonus = 20;
    } else if (daysActive >= 5) {
      consistencyBonus = 10;
    }
  }
  
  this.workScore = Math.round(jobsScore + ratingScore + consistencyBonus);
  return this.workScore;
};

workerProfileSchema.methods.updateActivity = function() {
  const today = new Date().getDay();
  if (!this.activeDays.includes(today)) {
    this.activeDays.push(today);
    if (this.activeDays.length > 7) {
      this.activeDays.shift();
    }
  }
  this.lastActiveDate = new Date();
};

const WorkerProfile = mongoose.model('WorkerProfile', workerProfileSchema);

module.exports = WorkerProfile;
