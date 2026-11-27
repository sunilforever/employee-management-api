const pool = require('../config/db');

const fields = ['first_name', 'last_name', 'email', 'phone', 'department', 'job_title', 'salary', 'hire_date'];

async function createEmployee(req, res, next) {
  try {
    const values = fields.map((field) => req.body[field] ?? null);
    const result = await pool.query(
      `INSERT INTO employees (${fields.join(', ')})
       VALUES (${fields.map((_, i) => `$${i + 1}`).join(', ')})
       RETURNING *`,
      values
    );
    res.status(201).json({ success: true, message: 'Employee created', data: result.rows[0] });
  } catch (err) { next(err); }
}

async function listEmployees(req, res, next) {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);
    const offset = (page - 1) * limit;
    const conditions = [];
    const values = [];

    if (req.query.department) {
      values.push(req.query.department);
      conditions.push(`department = $${values.length}`);
    }
    if (req.query.search) {
      values.push(`%${req.query.search}%`);
      conditions.push(`(first_name ILIKE $${values.length} OR last_name ILIKE $${values.length} OR email ILIKE $${values.length})`);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const countResult = await pool.query(`SELECT COUNT(*)::int AS total FROM employees ${where}`, values);
    values.push(limit, offset);
    const result = await pool.query(
      `SELECT * FROM employees ${where} ORDER BY id DESC LIMIT $${values.length - 1} OFFSET $${values.length}`,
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

async function getEmployee(req, res, next) {
  try {
    const result = await pool.query('SELECT * FROM employees WHERE id = $1', [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) { next(err); }
}

async function updateEmployee(req, res, next) {
  try {
    const updates = fields.filter((field) => Object.prototype.hasOwnProperty.call(req.body, field));
    const values = updates.map((field) => req.body[field] ?? null);
    const assignments = updates.map((field, index) => `${field} = $${index + 1}`);
    values.push(req.params.id);
    const result = await pool.query(
      `UPDATE employees SET ${assignments.join(', ')}, updated_at = NOW()
       WHERE id = $${values.length} RETURNING *`,
      values
    );
    if (!result.rowCount) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, message: 'Employee updated', data: result.rows[0] });
  } catch (err) { next(err); }
}

async function deleteEmployee(req, res, next) {
  try {
    const result = await pool.query('DELETE FROM employees WHERE id = $1 RETURNING id', [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, message: 'Employee deleted', data: { id: result.rows[0].id } });
  } catch (err) { next(err); }
}

module.exports = { createEmployee, listEmployees, getEmployee, updateEmployee, deleteEmployee };
