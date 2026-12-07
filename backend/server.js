const express = require('express');
const { Pool } = require('pg');
const app = express();

const pool = new Pool({
  host: process.env.DB_HOST || 'postgres',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'appdb',
  port: 5432
});

async function init() {
  for (let i = 0; i < 30; i++) {
    try {
      await pool.query('CREATE TABLE IF NOT EXISTS visits (id SERIAL PRIMARY KEY, ts TIMESTAMP DEFAULT NOW())');
      console.log('DB ready');
      return;
    } catch (e) {
      console.log('Waiting for DB...');
      await new Promise(r => setTimeout(r, 2000));
    }
  }
}

app.get('/api/health', (req, res) => res.json({ status: 'ok', pod: process.env.HOSTNAME }));

app.get('/api/visits', async (req, res) => {
  try {
    await pool.query('CREATE TABLE IF NOT EXISTS visits (id SERIAL PRIMARY KEY, ts TIMESTAMP DEFAULT NOW())');
    await pool.query('INSERT INTO visits DEFAULT VALUES');
    const r = await pool.query('SELECT COUNT(*) FROM visits');
    res.json({ visits: Number(r.rows[0].count), pod: process.env.HOSTNAME });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

init().then(() => app.listen(3000, '0.0.0.0', () => console.log('Backend on 3000')));