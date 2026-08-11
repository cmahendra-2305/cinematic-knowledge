const Collaboration = require('../models/Collaboration');
const sendEmail = require('../config/email');

const defaultCollaborations = [
  {
    _id: 'collab_1',
    name: 'Sarah Lin',
    company: 'Aetheria AI Studio',
    email: 'sarah@aetheria.ai',
    phone: '+1 (555) 234-5678',
    website: 'https://aetheria.ai',
    campaignType: 'Sponsored Reel',
    budget: '₹25,000 – ₹50,000',
    platforms: ['Instagram', 'YouTube'],
    description: 'We are launching our cinematic video generation model and would like a 60-second narrative breakdown featuring our software.',
    status: 'New',
    createdAt: new Date('2026-08-01')
  },
  {
    _id: 'collab_2',
    name: 'Marcus Vance',
    company: 'Quantum Tech Gear',
    email: 'marcus@quantumgear.com',
    phone: '+1 (555) 987-6543',
    website: 'https://quantumgear.com',
    campaignType: 'Product Video',
    budget: '₹50,000+',
    platforms: ['Instagram + YouTube'],
    description: 'Cyberpunk style showcase for our noise-canceling headsets integrated into futuristic Sci-Fi story.',
    status: 'Negotiating',
    createdAt: new Date('2026-08-03')
  }
];

let memoryCollaborations = [...defaultCollaborations];

exports.createCollaboration = async (req, res, next) => {
  try {
    const data = req.body;

    let collab;
    if (Collaboration.db && Collaboration.db.readyState === 1) {
      collab = await Collaboration.create(data);
    } else {
      collab = {
        _id: 'collab_' + Date.now(),
        ...data,
        status: 'New',
        createdAt: new Date()
      };
      memoryCollaborations.unshift(collab);
    }

    // Send email notification to creator
    const creatorEmail = process.env.ADMIN_NOTIFICATION_EMAIL || 'mahiaivisuals@gmail.com';
    sendEmail({
      to: creatorEmail,
      subject: `🎬 New Collaboration Request from ${data.company} (${data.name})`,
      text: `New Collaboration Request:
      
Company: ${data.company}
Contact Name: ${data.name}
Email: ${data.email}
Phone: ${data.phone || 'N/A'}
Website: ${data.website || 'N/A'}
Campaign Type: ${data.campaignType}
Budget: ${data.budget}
Platforms: ${Array.isArray(data.platforms) ? data.platforms.join(', ') : data.platforms}

Campaign Description:
${data.description}`
    });

    // Send automated confirmation email to brand
    sendEmail({
      to: data.email,
      subject: `Thank you for reaching out to Mahi Ai Visuals!`,
      text: `Hi ${data.name},

Thank you for your interest in collaborating with Mahi Ai Visuals! We have received your campaign request for ${data.company}.

Our team is reviewing your requirements and will get back to you within 24 hours to discuss creative direction and proposal details.

Best regards,
Mahi Ai Visuals Studio Team`
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your collaboration request has been received. I will get back to you soon.',
      data: collab
    });
  } catch (error) {
    next(error);
  }
};

exports.getCollaborations = async (req, res, next) => {
  try {
    if (Collaboration.db && Collaboration.db.readyState === 1) {
      const collabs = await Collaboration.find().sort({ createdAt: -1 });
      return res.json({ success: true, count: collabs.length, data: collabs });
    }

    res.json({ success: true, count: memoryCollaborations.length, data: memoryCollaborations });
  } catch (error) {
    next(error);
  }
};

exports.updateCollaborationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['New', 'Contacted', 'Negotiating', 'Accepted', 'Completed', 'Rejected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status value' });
    }

    if (Collaboration.db && Collaboration.db.readyState === 1) {
      const collab = await Collaboration.findByIdAndUpdate(
        req.params.id, 
        { status }, 
        { new: true }
      );
      if (!collab) return res.status(404).json({ success: false, error: 'Request not found' });
      return res.json({ success: true, data: collab });
    }

    const collab = memoryCollaborations.find(c => c._id === req.params.id);
    if (!collab) return res.status(404).json({ success: false, error: 'Request not found' });
    
    collab.status = status;
    res.json({ success: true, data: collab });
  } catch (error) {
    next(error);
  }
};

exports.deleteCollaboration = async (req, res, next) => {
  try {
    if (Collaboration.db && Collaboration.db.readyState === 1) {
      const collab = await Collaboration.findByIdAndDelete(req.params.id);
      if (!collab) return res.status(404).json({ success: false, error: 'Request not found' });
      return res.json({ success: true, message: 'Collaboration request deleted' });
    }

    memoryCollaborations = memoryCollaborations.filter(c => c._id !== req.params.id);
    res.json({ success: true, message: 'Collaboration request deleted' });
  } catch (error) {
    next(error);
  }
};
