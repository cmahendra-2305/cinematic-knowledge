// Input sanitization and validation helper middleware

const validateEmail = (email) => {
  const re = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  return re.test(email);
};

const validateCollaboration = (req, res, next) => {
  const { name, company, email, campaignType, budget, description } = req.body;

  if (!name || !company || !email || !campaignType || !budget || !description) {
    return res.status(400).json({ 
      success: false, 
      error: 'Please fill in all required fields: name, company, email, campaignType, budget, description.' 
    });
  }

  if (!validateEmail(email)) {
    return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
  }

  next();
};

const validateContact = (req, res, next) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ 
      success: false, 
      error: 'Please fill in all required fields: name, email, subject, message.' 
    });
  }

  if (!validateEmail(email)) {
    return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
  }

  next();
};

module.exports = {
  validateCollaboration,
  validateContact,
  validateEmail
};
