const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const {
  createRefreshToken, hashToken, setRefreshCookie, clearRefreshCookie,
  getRefreshCookie, signAccessToken, refreshExpiryDate
} = require('../utils/auth');

const publicUser = (user) => ({
  id: user.id,
  full_name: user.full_name,
  email: user.email,
  role: user.role
});

function issueAccessToken(res, user) {
  const accessToken = signAccessToken(user);
  return res.json({
    success: true,
    message: 'Authentication successful',
    data: {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
      user: publicUser(user)
    }
  });
}

async function saveRefreshToken(client, userId, rawToken) {
  await client.query(
    'INSERT INTO public.refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
    [userId, hashToken(rawToken), refreshExpiryDate()]
  );
}

async function signup(req, res, next) {
  try {
    const rounds = Math.min(14, Math.max(10, Number(process.env.BCRYPT_SALT_ROUNDS || 12)));
    const passwordHash = await bcrypt.hash(req.body.password, rounds);
    const result = await pool.query(
      `INSERT INTO public.users (full_name, email, password_hash, role)
       VALUES ($1, LOWER($2), $3, 'employee')
       RETURNING id, full_name, email, role`,
      [req.body.full_name, req.body.email, passwordHash]
    );
    return res.status(201).json({ success: true, message: 'User registered successfully', data: publicUser(result.rows[0]) });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await pool.query(
      'SELECT id, full_name, email, password_hash, role, is_active FROM public.users WHERE LOWER(email) = LOWER($1)',
      [req.body.email]
    );
    const user = result.rows[0];
    const valid = user && user.is_active && await bcrypt.compare(req.body.password, user.password_hash);
    if (!valid) return res.status(401).json({ success: false, message: 'Invalid email or password' });

    const rawToken = createRefreshToken();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('UPDATE public.users SET last_login_at = NOW(), updated_at = NOW() WHERE id = $1', [user.id]);
      await saveRefreshToken(client, user.id, rawToken);
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally { client.release(); }

    setRefreshCookie(res, rawToken);
    return issueAccessToken(res, user);
  } catch (err) { next(err); }
}

async function me(req, res) {
  return res.json({ success: true, data: publicUser(req.user) });
}

async function refresh(req, res, next) {
  const rawToken = getRefreshCookie(req);
  if (!rawToken) return res.status(401).json({ success: false, message: 'Refresh token required' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const tokenHash = hashToken(rawToken);
    const found = await client.query(
      `SELECT rt.id AS refresh_id, rt.user_id, u.id, u.full_name, u.email, u.role, u.is_active
       FROM public.refresh_tokens rt JOIN public.users u ON u.id = rt.user_id
       WHERE rt.token_hash = $1 AND rt.revoked_at IS NULL AND rt.expires_at > NOW()
       FOR UPDATE OF rt`, [tokenHash]
    );
    const user = found.rows[0];
    if (!user || !user.is_active) {
      await client.query('ROLLBACK');
      clearRefreshCookie(res);
      return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
    }

    const newRawToken = createRefreshToken();
    await client.query('UPDATE public.refresh_tokens SET revoked_at = NOW() WHERE id = $1', [user.refresh_id]);
    await saveRefreshToken(client, user.id, newRawToken);
    await client.query('COMMIT');
    setRefreshCookie(res, newRawToken);
    return issueAccessToken(res, user);
  } catch (err) {
    try { await client.query('ROLLBACK'); } catch (_) {}
    next(err);
  } finally { client.release(); }
}

async function logout(req, res, next) {
  try {
    const rawToken = getRefreshCookie(req);
    if (rawToken) {
      await pool.query('UPDATE public.refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1 AND revoked_at IS NULL', [hashToken(rawToken)]);
    }
    clearRefreshCookie(res);
    return res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) { next(err); }
}

async function changePassword(req, res, next) {
  const client = await pool.connect();
  try {
    const result = await client.query('SELECT password_hash FROM public.users WHERE id = $1 AND is_active = TRUE', [req.user.id]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(req.body.current_password, user.password_hash))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }
    if (req.body.current_password === req.body.new_password) {
      return res.status(400).json({ success: false, message: 'New password must be different from current password' });
    }
    const rounds = Math.min(14, Math.max(10, Number(process.env.BCRYPT_SALT_ROUNDS || 12)));
    const passwordHash = await bcrypt.hash(req.body.new_password, rounds);
    await client.query('BEGIN');
    await client.query('UPDATE public.users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [passwordHash, req.user.id]);
    await client.query('UPDATE public.refresh_tokens SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL', [req.user.id]);
    await client.query('COMMIT');
    clearRefreshCookie(res);
    return res.json({ success: true, message: 'Password changed. Please log in again.' });
  } catch (err) {
    try { await client.query('ROLLBACK'); } catch (_) {}
    next(err);
  } finally { client.release(); }
}

module.exports = { signup, login, me, refresh, logout, changePassword };
