const express = require('express');
const router = express.Router();
const { createContact, getContacts, deleteContact } = require('../controllers/contactController');
const { validateContact } = require('../middleware/validation');
const { protect } = require('../middleware/auth');

router.route('/')
  .post(validateContact, createContact)
  .get(protect, getContacts);

router.route('/:id')
  .delete(protect, deleteContact);

module.exports = router;
