function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.code === '23505') {
    return res.status(409).json({ success: false, message: 'An employee with this email already exists.' });
  }
  if (err.code === '23503') {
    return res.status(400).json({ success: false, message: 'Related record does not exist.' });
  }
  if (err.code === '23514' || err.code === '22P02' || err.code === '22007') {
    return res.status(400).json({ success: false, message: 'Invalid value provided.' });
  }
  res.status(err.status || 500).json({
    success: false,
    message: err.status && err.status < 500 ? err.message : 'Internal server error'
  });
}

module.exports = { notFound, errorHandler };
