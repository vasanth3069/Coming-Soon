require('dotenv').config();
const express = require('express');
const path = require('path');
const { getClient, ensureSchema } = require('./lib/db');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware ----------
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ---------- Routes ----------

// Handle the "work with us" / newsletter form
app.post('/api/signup', async (req, res) => {
  const { email, portfolio, roles } = req.body || {};

  if (!isValidEmail(email)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }
  if (roles !== undefined && !Array.isArray(roles)) {
    return res.status(400).json({ ok: false, error: 'Invalid roles format.' });
  }

  try {
    await ensureSchema();
    const sql = getClient();

    await sql`
      INSERT INTO signups (email, portfolio, roles)
      VALUES (${email.trim().toLowerCase()}, ${(portfolio || '').trim()}, ${JSON.stringify(roles || [])}::jsonb)
    `;

    return res.json({ ok: true });
  } catch (err) {
    // Postgres unique-violation error code is 23505
    if (err.code === '23505') {
      return res.status(409).json({ ok: false, error: "You're already on the list — we've got you!" });
    }
    console.error('Signup error:', err);
    return res.status(500).json({ ok: false, error: 'Something went wrong. Please try again.' });
  }
});

// Admin view of signups
app.get('/api/signups', async (req, res) => {
  try {
    await ensureSchema();
    const sql = getClient();
    const rows = await sql`SELECT * FROM signups ORDER BY created_at DESC`;
    res.json(rows);
  } catch (err) {
    console.error('Fetch signups error:', err);
    res.status(500).json({ ok: false, error: 'Failed to fetch signups.' });
  }
});

app.get('/health', (req, res) => res.json({ ok: true }));

// Local development listener
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Re-Runway server running → http://localhost:${PORT}`);
  });
}

// Export for Vercel serverless deployment
module.exports = app;
