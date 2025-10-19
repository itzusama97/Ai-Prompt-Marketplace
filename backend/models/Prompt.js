import mongoose from 'mongoose';

const promptSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  promptText: {
    type: String,
    required: [true, 'Please add prompt text'],
    maxlength: [5000, 'Prompt text cannot be more than 5000 characters']
  },
  outputImage: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    enum: ['ChatGPT', 'Midjourney', 'DALL-E', 'Stable Diffusion', 'Other']
  },
  aiType: {
    type: String,
    required: false,
    enum: ['ChatGPT', 'Midjourney', 'DALL-E', 'Stable Diffusion', 'Other'],
    default: 'Other'
  },
  tags: [{
    type: String,
    trim: true
  }],
  price: {
    type: Number,
    required: true,
    min: 0
  },
  isPaid: {
    type: Boolean,
    default: false
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  trendScore: {
    type: Number,
    default: 0
  },
  purchaseCount: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  viewedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  saveCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Calculate trend score before saving
promptSchema.pre('save', function(next) {
  this.trendScore = (this.likes.length * 2) + (this.views * 1) + (this.saveCount * 3) + (this.purchaseCount * 5);
  next();
});

export default mongoose.model('Prompt', promptSchema);