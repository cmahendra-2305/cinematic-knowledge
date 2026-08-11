const Video = require('../models/Video');

// Default fallback video data in case database is offline
const defaultVideos = [
  {
    _id: 'v1',
    title: 'The Lost Pyramids of Antarctica: Ice Melt Uncovers Anomaly',
    description: 'Deep below 2 miles of Antarctic ice, recent satellite thermal scans revealed symmetrical geometric structures that resemble ancient pyramids.',
    category: 'Ancient Mysteries',
    platform: 'Instagram & YouTube',
    thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    externalUrl: 'https://instagram.com',
    views: 890000,
    duration: '0:58',
    featured: true,
    publishedDate: new Date('2026-01-15')
  },
  {
    _id: 'v2',
    title: 'What Happens inside a Black Hole Event Horizon?',
    description: 'Visualizing spaghettification and gravitational time dilation using advanced AI physics simulation rendering.',
    category: 'Space & Science',
    platform: 'YouTube Shorts',
    thumbnailUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    externalUrl: 'https://youtube.com',
    views: 1420000,
    duration: '0:54',
    featured: true,
    publishedDate: new Date('2026-02-02')
  },
  {
    _id: 'v3',
    title: 'Autonomous AI Neural Swarms in 2030',
    description: 'How bio-synthetic AI chips will enable self-replicating micro-satellites and autonomous deep-space exploration.',
    category: 'AI & Future',
    platform: 'Instagram Reels',
    thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    externalUrl: 'https://instagram.com',
    views: 650000,
    duration: '0:45',
    featured: true,
    publishedDate: new Date('2026-02-20')
  },
  {
    _id: 'v4',
    title: '5 Forgotten Empires That Dominated the Silk Road',
    description: 'From Sogdia to Parthia: how ancient trade networks generated wealthy, lost civilizations erased by time.',
    category: 'World Facts',
    platform: 'Instagram & YouTube',
    thumbnailUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    externalUrl: 'https://youtube.com',
    views: 420000,
    duration: '0:59',
    featured: false,
    publishedDate: new Date('2026-03-01')
  },
  {
    _id: 'v5',
    title: 'The Neuroscience of Deep Work & Flow State',
    description: 'How high performers manipulate dopamine and theta brainwaves to achieve 10x creative output.',
    category: 'Knowledge & Success',
    platform: 'YouTube Shorts',
    thumbnailUrl: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=1200&q=80',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoylikes.mp4',
    externalUrl: 'https://youtube.com',
    views: 980000,
    duration: '0:52',
    featured: true,
    publishedDate: new Date('2026-03-10')
  },
  {
    _id: 'v6',
    title: 'Cyberpunk Next-Gen Smart Watch Brand Integration',
    description: 'Spec-commercial showcasing futuristic wearable AI companion technology with high retention visuals.',
    category: 'Brand Content',
    platform: 'Sponsored Campaign',
    thumbnailUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    externalUrl: 'https://instagram.com',
    views: 1100000,
    duration: '0:48',
    featured: true,
    publishedDate: new Date('2026-03-18')
  }
];

let memoryVideos = [...defaultVideos];

exports.getVideos = async (req, res, next) => {
  try {
    const { category, search, featured } = req.query;

    if (Video.db && Video.db.readyState === 1) {
      let query = {};
      if (category && category !== 'All') {
        query.category = category;
      }
      if (featured === 'true') {
        query.featured = true;
      }
      if (search) {
        query.title = { $regex: search, $options: 'i' };
      }

      const videos = await Video.find(query).sort({ publishedDate: -1 });
      return res.json({ success: true, count: videos.length, data: videos });
    }

    // Fallback in-memory query
    let filtered = memoryVideos;
    if (category && category !== 'All') {
      filtered = filtered.filter(v => v.category.toLowerCase() === category.toLowerCase());
    }
    if (featured === 'true') {
      filtered = filtered.filter(v => v.featured);
    }
    if (search) {
      filtered = filtered.filter(v => v.title.toLowerCase().includes(search.toLowerCase()));
    }

    res.json({ success: true, count: filtered.length, data: filtered });
  } catch (error) {
    next(error);
  }
};

exports.getVideoById = async (req, res, next) => {
  try {
    if (Video.db && Video.db.readyState === 1) {
      const video = await Video.findById(req.params.id);
      if (!video) return res.status(404).json({ success: false, error: 'Video not found' });
      return res.json({ success: true, data: video });
    }

    const video = memoryVideos.find(v => v._id === req.params.id);
    if (!video) return res.status(404).json({ success: false, error: 'Video not found' });
    res.json({ success: true, data: video });
  } catch (error) {
    next(error);
  }
};

exports.createVideo = async (req, res, next) => {
  try {
    if (Video.db && Video.db.readyState === 1) {
      const video = await Video.create(req.body);
      return res.status(201).json({ success: true, data: video });
    }

    const newVideo = {
      _id: 'v_' + Date.now(),
      ...req.body,
      views: req.body.views || 0,
      publishedDate: new Date(),
      createdAt: new Date()
    };
    memoryVideos.unshift(newVideo);
    res.status(201).json({ success: true, data: newVideo });
  } catch (error) {
    next(error);
  }
};

exports.updateVideo = async (req, res, next) => {
  try {
    if (Video.db && Video.db.readyState === 1) {
      const video = await Video.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!video) return res.status(404).json({ success: false, error: 'Video not found' });
      return res.json({ success: true, data: video });
    }

    const index = memoryVideos.findIndex(v => v._id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, error: 'Video not found' });
    
    memoryVideos[index] = { ...memoryVideos[index], ...req.body };
    res.json({ success: true, data: memoryVideos[index] });
  } catch (error) {
    next(error);
  }
};

exports.deleteVideo = async (req, res, next) => {
  try {
    if (Video.db && Video.db.readyState === 1) {
      const video = await Video.findByIdAndDelete(req.params.id);
      if (!video) return res.status(404).json({ success: false, error: 'Video not found' });
      return res.json({ success: true, message: 'Video deleted' });
    }

    memoryVideos = memoryVideos.filter(v => v._id !== req.params.id);
    res.json({ success: true, message: 'Video deleted' });
  } catch (error) {
    next(error);
  }
};
