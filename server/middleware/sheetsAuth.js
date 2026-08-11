/**
 * Sheets Sync Authentication Middleware
 * Validates a simple secret key sent in the X-Sheets-Key header.
 * This allows Google Apps Script to authenticate without a full JWT flow.
 */
const sheetsAuth = (req, res, next) => {
  const providedKey = req.headers['x-sheets-key'];
  const expectedKey = process.env.SHEETS_SYNC_KEY;

  if (!expectedKey) {
    return res.status(500).json({
      success: false,
      error: 'SHEETS_SYNC_KEY is not configured in environment variables.'
    });
  }

  if (!providedKey || providedKey !== expectedKey) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Invalid or missing X-Sheets-Key header.'
    });
  }

  next();
};

module.exports = sheetsAuth;
