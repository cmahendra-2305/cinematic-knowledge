const express = require('express');
const router = express.Router();
const { createCollaboration, getCollaborations, updateCollaborationStatus, deleteCollaboration } = require('../controllers/collaborationController');
const { validateCollaboration } = require('../middleware/validation');
const { protect } = require('../middleware/auth');

router.route('/')
  .post(validateCollaboration, createCollaboration)
  .get(protect, getCollaborations);

router.route('/:id')
  .put(protect, updateCollaborationStatus)
  .delete(protect, deleteCollaboration);

module.exports = router;
