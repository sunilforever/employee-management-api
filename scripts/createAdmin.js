require('dotenv').config();
const readline = require('readline');
const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');

function ask(question, hidden = false) {
  return new Promise((resolve, reject) => {
    if (!hidden || !process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      rl.question(question, (answer) => { rl.close(); resolve(answer.trim()); });
      return;
    }
    process.stdout.write(question);
    let value = '';
    const onData = (chunk) => {
      const char = chunk.toString('utf8');
      if (char === '\u0003') {
        process.stdin.setRawMode(false);
        process.stdin.pause();
        process.stdin.removeListener('data', onData);
        reject(new Error('Cancelled'));
      } else if (char === '\r' || char === '\n') {
        process.stdout.write('\n');
        process.stdin.setRawMode(false);
        process.stdin.pause();
        process.stdin.removeListener('data', onData);
        resolve(value);
      } else if (char === '\u007f' || char === '\b') {
        value = value.slice(0, -1);
      } else {
        value += char;
      }
    };
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', onData);
  });
}

(async () => {
  try {
    console.log('Create the initial administrator account. Password input will be hidden.');
    const fullName = await ask('Full name: ');
    const email = (await ask('Email: ')).toLowerCase();
    const password = await ask('Password (12+ chars, upper/lower/number/special): ', true);
    if (fullName.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid name and email.');
    if (password.length < 12 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
      throw new Error('Password does not meet the password policy.');
    }
    const rounds = Math.min(14, Math.max(10, Number(process.env.BCRYPT_SALT_ROUNDS || 12)));
    const passwordHash = await bcrypt.hash(password, rounds);
    const result = await pool.query(
      `INSERT INTO public.users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, 'admin') RETURNING id, full_name, email, role`,
      [fullName, email, passwordHash]
    );
    console.log('Administrator created:', result.rows[0]);
  } catch (err) {
    if (err.code === '23505') console.error('An account with this email already exists.');
    else console.error('Admin creation failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
