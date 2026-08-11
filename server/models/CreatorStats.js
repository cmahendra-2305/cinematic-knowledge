const mongoose = require('mongoose');

const CreatorStatsSchema = new mongoose.Schema({
  instagramFollowers: { type: Number, default: 28500 },
  instagramViews: { type: Number, default: 4200000 },
  instagramEngagement: { type: Number, default: 6.8 },
  youtubeSubscribers: { type: Number, default: 19400 },
  youtubeViews: { type: Number, default: 3100000 },
  totalVideos: { type: Number, default: 145 },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CreatorStats', CreatorStatsSchema);
