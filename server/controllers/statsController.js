const CreatorStats = require('../models/CreatorStats');

let memoryStats = {
  instagramFollowers: 28500,
  instagramViews: 4200000,
  instagramEngagement: 6.8,
  youtubeSubscribers: 19400,
  youtubeViews: 3100000,
  totalVideos: 145,
  updatedAt: new Date()
};

exports.getStats = async (req, res, next) => {
  try {
    if (CreatorStats.db && CreatorStats.db.readyState === 1) {
      let stats = await CreatorStats.findOne();
      if (!stats) {
        stats = await CreatorStats.create(memoryStats);
      }
      return res.json({ success: true, data: stats });
    }

    res.json({ success: true, data: memoryStats });
  } catch (error) {
    next(error);
  }
};

exports.updateStats = async (req, res, next) => {
  try {
    if (CreatorStats.db && CreatorStats.db.readyState === 1) {
      let stats = await CreatorStats.findOne();
      if (!stats) {
        stats = await CreatorStats.create({ ...req.body, updatedAt: Date.now() });
      } else {
        Object.assign(stats, req.body);
        stats.updatedAt = Date.now();
        await stats.save();
      }
      return res.json({ success: true, data: stats });
    }

    memoryStats = { ...memoryStats, ...req.body, updatedAt: new Date() };
    res.json({ success: true, data: memoryStats });
  } catch (error) {
    next(error);
  }
};
