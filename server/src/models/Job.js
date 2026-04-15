const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  worker: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in-progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  scheduledDate: {
    type: Date,
    required: [true, 'Scheduled date is required']
  },
  scheduledTime: {
    type: String,
    required: [true, 'Scheduled time is required']
  },
  address: {
    type: String,
    required: [true, 'Address is required']
  },
  location: {
    coordinates: {
      type: [Number],
      default: [0, 0]
    }
  },
  items: [{
    type: {
      type: String,
      enum: ['shirt', 'pant', 'others'],
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    }
  }],
  subtotal: {
    type: Number,
    default: 0
  },
  totalAmount: {
    type: Number,
    default: 0
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  rating: {
    stars: {
      type: Number,
      min: 1,
      max: 5
    },
    feedback: {
      type: String,
      maxlength: [500, 'Feedback cannot exceed 500 characters']
    }
  },
  completedAt: {
    type: Date,
    default: null
  },
  cancelledAt: {
    type: Date,
    default: null
  },
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  cancellationReason: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

jobSchema.index({ customer: 1, status: 1 });
jobSchema.index({ worker: 1, status: 1 });
jobSchema.index({ status: 1, scheduledDate: 1 });
jobSchema.index({ createdAt: -1 });

jobSchema.pre('save', function(next) {
  if (this.isModified('items')) {
    this.subtotal = this.items.reduce((sum, item) => {
      const price = item.type === 'shirt' ? 8 : item.type === 'pant' ? 10 : 5;
      return sum + (price * item.quantity);
    }, 0);
    
    const minimum = 50;
    this.totalAmount = Math.max(this.subtotal, minimum);
  }
  next();
});

const Job = mongoose.model('Job', jobSchema);

module.exports = Job;
