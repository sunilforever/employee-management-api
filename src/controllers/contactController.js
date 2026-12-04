const pool = require('../config/db');

async function createContact(req, res, next) {
  try {
    const { name, email, phone = null, subject, message } = req.body;
    const result = await pool.query(
      `INSERT INTO contact_messages (name, email, phone, subject, message)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, phone, subject, status, created_at`,
      [name, email, phone, subject, message]
    );
    res.status(201).json({
      success: true,
      message: 'Your enquiry has been submitted successfully.',
      data: result.rows[0]
    });
  } catch (err) { next(err); }
}

async function listContacts(req, res, next) {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);
    const offset = (page - 1) * limit;
    const conditions = [];
    const values = [];

    if (req.query.status) {
      values.push(req.query.status);
      conditions.push(`status = $${values.length}`);
    }
    if (req.query.search) {
      values.push(`%${req.query.search}%`);
      conditions.push(`(name ILIKE $${values.length} OR email ILIKE $${values.length} OR subject ILIKE $${values.length})`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM contact_messages ${where}`, values
    );
    values.push(limit, offset);
    const result = await pool.query(
      `SELECT id, name, email, phone, subject, message, status, created_at, updated_at
       FROM contact_messages ${where}
       ORDER BY created_at DESC, id DESC
       LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values
    );

    const total = countResult.rows[0].total;
    res.json({
      success: true,
      data: result.rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
    });
  } catch (err) { next(err); }
}

async function getContact(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, name, email, phone, subject, message, status, created_at, updated_at
       FROM contact_messages WHERE id = $1`,
      [req.params.id]
    );
    if (!result.rowCount) {
      return res.status(404).json({ success: false, message: 'Contact message not found' });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) { next(err); }
}

async function updateContactStatus(req, res, next) {
  try {
    const result = await pool.query(
      `UPDATE contact_messages
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, name, email, subject, status, created_at, updated_at`,
      [req.body.status, req.params.id]
    );
    if (!result.rowCount) {
      return res.status(404).json({ success: false, message: 'Contact message not found' });
    }
    res.json({ success: true, message: 'Contact message status updated', data: result.rows[0] });
  } catch (err) { next(err); }
}

async function deleteContact(req, res, next) {
  try {
    const result = await pool.query(
      'DELETE FROM contact_messages WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    if (!result.rowCount) {
      return res.status(404).json({ success: false, message: 'Contact message not found' });
    }
    res.json({
      success: true,
      message: 'Contact message deleted',
      data: { id: result.rows[0].id }
    });
  } catch (err) { next(err); }
}

module.exports = {
  createContact,
  listContacts,
  getContact,
  updateContactStatus,
  deleteContact
};
