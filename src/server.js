require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const pool = require('./config/db');
const employeeRoutes = require('./routes/employeeRoutes');
const contactRoutes = require('./routes/contactRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

app.get('/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ success: true, message: 'API and database are healthy' });
  } catch (err) { next(err); }
});

const cors = require('cors');

app.use(cors({
  origin: 'http://localhost:3001'
}));

app.use('/api/employees', employeeRoutes);
app.use('/api/contact', contactRoutes);
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT || 3000);
const server = app.listen(port, () => console.log(`Employee API listening on port ${port}`));

async function shutdown() {
  console.log('Shutting down server...');
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
