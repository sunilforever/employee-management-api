const crypto = require('crypto');

function createRefreshToken() {
  return crypto.randomBytes(48).toString('base64url');
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function cookieOptions() {
  const production = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: production,
    sameSite: process.env.REFRESH_COOKIE_SAME_SITE || 'lax',
    path: '/api/auth',
    maxAge: Number(process.env.REFRESH_TOKEN_DAYS || 7) * 24 * 60 * 60 * 1000
  };
}

function setRefreshCookie(res, token) {
  res.cookie(process.env.REFRESH_COOKIE_NAME || 'employee_refresh', token, cookieOptions());
}

function clearRefreshCookie(res) {
  const options = cookieOptions();
  delete options.maxAge;
  res.clearCookie(process.env.REFRESH_COOKIE_NAME || 'employee_refresh', options);
}

function getRefreshCookie(req) {
  return req.cookies?.[process.env.REFRESH_COOKIE_NAME || 'employee_refresh'];
}

function signAccessToken(user) {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_ACCESS_SECRET must be set to a random secret of at least 32 characters');
  return require('jsonwebtoken').sign(
    { role: user.role, email: user.email },
    secret,
    { subject: String(user.id), expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m', issuer: 'employee-management-api', audience: 'employee-management-ui' }
  );
}

function refreshExpiryDate() {
  const days = Math.max(1, Number(process.env.REFRESH_TOKEN_DAYS || 7));
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

module.exports = { createRefreshToken, hashToken, setRefreshCookie, clearRefreshCookie, getRefreshCookie, signAccessToken, refreshExpiryDate };
