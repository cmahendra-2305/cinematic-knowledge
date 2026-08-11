const mongoose = require('mongoose');

const VideoSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { 
    type: String, 
    required: true, 
    enum: ['Ancient Mysteries', 'Space & Science', 'AI & Future', 'World Facts', 'Knowledge & Success', 'Brand Content'] 
  },
  platform: { type: String, default: 'Instagram & YouTube' },
  thumbnailUrl: { type: String, required: true },
  videoUrl: { type: String, required: true },
  externalUrl: { type: String, default: '#' },
  views: { type: Number, default: 0 },
  duration: { type: String, default: '0:60' },
  featured: { type: Boolean, default: false },
  publishedDate: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Video', VideoSchema);
