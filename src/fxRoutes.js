const express = require('express');
const { convert, getRates } = require('./fx');

const router = express.Router();

// GET /fx/rates — full cross-rate table
router.get('/rates', (req, res) => {
  res.json(getRates());
});

// GET /fx/convert?from=USD&to=ZAR&amount=100
router.get('/convert', (req, res) => {
  const amount = parseFloat(req.query.amount);
  const { from, to } = req.query;

  if (!req.query.amount) return res.status(400).json({ error: 'amount is required' });
  if (isNaN(amount)) return res.status(400).json({ error: 'amount must be a number' });
  if (!from) return res.status(400).json({ error: 'from is required' });
  if (!to) return res.status(400).json({ error: 'to is required' });

  const { error, ...result } = convert({ amount, from: from.toUpperCase(), to: to.toUpperCase() });
  if (error) return res.status(400).json({ error });
  res.json(result);
});

// POST /fx/convert — same as GET but body-driven (useful for large payloads or scripting)
router.post('/convert', (req, res) => {
  const { amount, from, to } = req.body;

  if (amount === undefined) return res.status(400).json({ error: 'amount is required' });
  if (!from) return res.status(400).json({ error: 'from is required' });
  if (!to) return res.status(400).json({ error: 'to is required' });

  const { error, ...result } = convert({
    amount: typeof amount === 'string' ? parseFloat(amount) : amount,
    from: from.toUpperCase(),
    to: to.toUpperCase(),
  });
  if (error) return res.status(400).json({ error });
  res.json(result);
});

module.exports = router;
