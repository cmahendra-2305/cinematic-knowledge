const mongoose = require('mongoose');
require('dotenv').config();

const Video = require('./models/Video');
const CreatorStats = require('./models/CreatorStats');
const User = require('./models/User');

const seedData = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cinematic_knowledge';
    await mongoose.connect(connStr);
    console.log('[Seed] Connected to MongoDB...');

    // Clear existing
    await Video.deleteMany();
    await CreatorStats.deleteMany();
    await User.deleteMany();

    console.log('[Seed] Cleared existing data.');

    // Seed Admin User
    const adminUser = new User({
      username: process.env.ADMIN_USERNAME || 'admin',
      email: process.env.ADMIN_EMAIL || 'mahiaivisuals@gmail.com',
      password: process.env.ADMIN_PASSWORD || 'cinematic_secure_password_2026',
      role: 'admin'
    });
    await adminUser.save();
    console.log('[Seed] Admin user created.');

    // Seed Creator Stats
    await CreatorStats.create({
      instagramFollowers: 28500,
      instagramViews: 4200000,
      instagramEngagement: 6.8,
      youtubeSubscribers: 19400,
      youtubeViews: 3100000,
      totalVideos: 145
    });
    console.log('[Seed] Creator Stats initialized.');

    // Seed Videos
    const videos = [
      {
        title: 'The Lost Pyramids of Antarctica: Ice Melt Uncovers Anomaly',
        description: 'Deep below 2 miles of Antarctic ice, recent satellite thermal scans revealed symmetrical geometric structures that resemble ancient pyramids built prior to the ice age.',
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

    await Video.insertMany(videos);
    console.log('[Seed] Portfolio videos inserted successfully.');

    console.log('[Seed] Database seeding completed cleanly.');
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error);
    process.exit(1);
  }
};

seedData();
