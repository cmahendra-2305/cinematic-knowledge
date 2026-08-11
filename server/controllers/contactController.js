const Contact = require('../models/Contact');
const sendEmail = require('../config/email');

const defaultContacts = [
  {
    _id: 'contact_1',
    name: 'David Reynolds',
    email: 'david@agencydigital.com',
    subject: 'Podcast Guest & Creator Interview',
    message: 'Loved your Antarctic Pyramid breakdown! Would love to feature your AI production workflow on our podcast.',
    isRead: false,
    createdAt: new Date('2026-08-04')
  }
];

let memoryContacts = [...defaultContacts];

exports.createContact = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;

    let contact;
    if (Contact.db && Contact.db.readyState === 1) {
      contact = await Contact.create({ name, email, subject, message });
    } else {
      contact = {
        _id: 'contact_' + Date.now(),
        name,
        email,
        subject,
        message,
        isRead: false,
        createdAt: new Date()
      };
      memoryContacts.unshift(contact);
    }

    // Email notification
    sendEmail({
      to: process.env.ADMIN_NOTIFICATION_EMAIL || 'mahiaivisuals@gmail.com',
      subject: `📩 New Website Contact Message: ${subject}`,
      text: `From: ${name} (${email})\nSubject: ${subject}\n\nMessage:\n${message}`
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Your message has been sent successfully.',
      data: contact
    });
  } catch (error) {
    next(error);
  }
};

exports.getContacts = async (req, res, next) => {
  try {
    if (Contact.db && Contact.db.readyState === 1) {
      const contacts = await Contact.find().sort({ createdAt: -1 });
      return res.json({ success: true, count: contacts.length, data: contacts });
    }

    res.json({ success: true, count: memoryContacts.length, data: memoryContacts });
  } catch (error) {
    next(error);
  }
};

exports.deleteContact = async (req, res, next) => {
  try {
    if (Contact.db && Contact.db.readyState === 1) {
      const contact = await Contact.findByIdAndDelete(req.params.id);
      if (!contact) return res.status(404).json({ success: false, error: 'Message not found' });
      return res.json({ success: true, message: 'Message deleted' });
    }

    memoryContacts = memoryContacts.filter(c => c._id !== req.params.id);
    res.json({ success: true, message: 'Message deleted' });
  } catch (error) {
    next(error);
  }
};
