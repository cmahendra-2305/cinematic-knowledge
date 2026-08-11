const mongoose = require('mongoose');

const CollaborationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, default: '' },
  website: { type: String, default: '' },
  campaignType: { 
    type: String, 
    required: true,
    enum: ['Sponsored Reel', 'YouTube Promotion', 'Product Video', 'AI Advertisement', 'Brand Story', 'UGC-Style Video', 'Long-Term Collaboration', 'Other']
  },
  budget: { type: String, required: true },
  platforms: [{ type: String }],
  description: { type: String, required: true },
  deliveryDate: { type: Date },
  status: { 
    type: String, 
    enum: ['New', 'Contacted', 'Negotiating', 'Accepted', 'Completed', 'Rejected'], 
    default: 'New' 
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Collaboration', CollaborationSchema);
