const express = require('express');
const router = express.Router();
const Video = require('../models/Video');
const Collaboration = require('../models/Collaboration');
const Contact = require('../models/Contact');
const sheetsAuth = require('../middleware/sheetsAuth');

// ─────────────────────────────────────────────────────────────
// GET /api/sheets/sync
// Pull ALL data from MongoDB → Google Sheets
// Returns Videos, Collaborations, and Contacts in one payload
// ─────────────────────────────────────────────────────────────
router.get('/sync', sheetsAuth, async (req, res) => {
  try {
    const [videos, collaborations, contacts] = await Promise.all([
      Video.find().sort({ createdAt: -1 }).lean(),
      Collaboration.find().sort({ createdAt: -1 }).lean(),
      Contact.find().sort({ createdAt: -1 }).lean()
    ]);

    res.json({
      success: true,
      syncedAt: new Date().toISOString(),
      data: {
        videos: videos.map(v => ({
          _id: v._id.toString(),
          title: v.title,
          description: v.description,
          category: v.category,
          platform: v.platform,
          thumbnailUrl: v.thumbnailUrl,
          videoUrl: v.videoUrl,
          externalUrl: v.externalUrl,
          views: v.views,
          duration: v.duration,
          featured: v.featured,
          publishedDate: v.publishedDate ? v.publishedDate.toISOString().split('T')[0] : '',
          createdAt: v.createdAt ? v.createdAt.toISOString().split('T')[0] : ''
        })),
        collaborations: collaborations.map(c => ({
          _id: c._id.toString(),
          name: c.name,
          company: c.company,
          email: c.email,
          phone: c.phone,
          website: c.website,
          campaignType: c.campaignType,
          budget: c.budget,
          platforms: Array.isArray(c.platforms) ? c.platforms.join(', ') : '',
          description: c.description,
          deliveryDate: c.deliveryDate ? c.deliveryDate.toISOString().split('T')[0] : '',
          status: c.status,
          createdAt: c.createdAt ? c.createdAt.toISOString().split('T')[0] : ''
        })),
        contacts: contacts.map(ct => ({
          _id: ct._id.toString(),
          name: ct.name,
          email: ct.email,
          subject: ct.subject,
          message: ct.message,
          isRead: ct.isRead,
          createdAt: ct.createdAt ? ct.createdAt.toISOString().split('T')[0] : ''
        }))
      }
    });
  } catch (err) {
    console.error('[Sheets Sync Pull Error]:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// POST /api/sheets/videos
// Push edited Video rows FROM Google Sheets → MongoDB
// Body: { videos: [{ _id, title, description, ... }] }
// ─────────────────────────────────────────────────────────────
router.post('/videos', sheetsAuth, async (req, res) => {
  try {
    const { videos } = req.body;

    if (!Array.isArray(videos) || videos.length === 0) {
      return res.status(400).json({ success: false, error: 'No video data provided.' });
    }

    const results = [];
    const errors = [];

    for (const v of videos) {
      try {
        if (!v._id) {
          // New row — create video
          const newVideo = await Video.create({
            title: v.title,
            description: v.description,
            category: v.category,
            platform: v.platform || 'Instagram & YouTube',
            thumbnailUrl: v.thumbnailUrl,
            videoUrl: v.videoUrl,
            externalUrl: v.externalUrl || '#',
            views: Number(v.views) || 0,
            duration: v.duration || '0:60',
            featured: String(v.featured).toLowerCase() === 'true'
          });
          results.push({ action: 'created', _id: newVideo._id.toString(), title: newVideo.title });
        } else {
          // Existing row — update video
          const updated = await Video.findByIdAndUpdate(
            v._id,
            {
              title: v.title,
              description: v.description,
              category: v.category,
              platform: v.platform,
              thumbnailUrl: v.thumbnailUrl,
              videoUrl: v.videoUrl,
              externalUrl: v.externalUrl,
              views: Number(v.views) || 0,
              duration: v.duration,
              featured: String(v.featured).toLowerCase() === 'true'
            },
            { new: true, runValidators: true }
          );
          if (updated) {
            results.push({ action: 'updated', _id: updated._id.toString(), title: updated.title });
          } else {
            errors.push({ _id: v._id, error: 'Video not found' });
          }
        }
      } catch (itemErr) {
        errors.push({ _id: v._id || 'new', error: itemErr.message });
      }
    }

    res.json({
      success: true,
      processed: results.length,
      results,
      errors
    });
  } catch (err) {
    console.error('[Sheets Push Videos Error]:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// POST /api/sheets/collaborations
// Push edited Collaboration status FROM Google Sheets → MongoDB
// Body: { collaborations: [{ _id, status, ... }] }
// ─────────────────────────────────────────────────────────────
router.post('/collaborations', sheetsAuth, async (req, res) => {
  try {
    const { collaborations } = req.body;

    if (!Array.isArray(collaborations) || collaborations.length === 0) {
      return res.status(400).json({ success: false, error: 'No collaboration data provided.' });
    }

    const results = [];
    const errors = [];

    for (const c of collaborations) {
      try {
        if (!c._id) {
          errors.push({ error: 'Missing _id — collaborations cannot be created from Sheets.' });
          continue;
        }
        const updated = await Collaboration.findByIdAndUpdate(
          c._id,
          { status: c.status },
          { new: true, runValidators: true }
        );
        if (updated) {
          results.push({ action: 'updated', _id: updated._id.toString(), status: updated.status });
        } else {
          errors.push({ _id: c._id, error: 'Collaboration not found' });
        }
      } catch (itemErr) {
        errors.push({ _id: c._id || 'unknown', error: itemErr.message });
      }
    }

    res.json({
      success: true,
      processed: results.length,
      results,
      errors
    });
  } catch (err) {
    console.error('[Sheets Push Collaborations Error]:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
