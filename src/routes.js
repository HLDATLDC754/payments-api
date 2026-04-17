const express = require('express');
const { createPayment, getPayment, listPayments, updatePaymentStatus, refundPayment } = require('./payments');

const router = express.Router();

// POST /payments — create a payment
router.post('/', (req, res) => {
  const { amount, currency, description } = req.body;
  const { payment, error } = createPayment({ amount, currency, description });
  if (error) return res.status(400).json({ error });
  res.status(201).json(payment);
});

// GET /payments — list payments
router.get('/', (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  const offset = parseInt(req.query.offset) || 0;
  const { status } = req.query;

  const result = listPayments({ status, limit, offset });
  if (result.error) return res.status(400).json({ error: result.error });
  res.json(result);
});

// GET /payments/:id — get a payment
router.get('/:id', (req, res) => {
  const { payment, error } = getPayment(req.params.id);
  if (error) return res.status(404).json({ error });
  res.json(payment);
});

// PATCH /payments/:id/status — update payment status
router.patch('/:id/status', (req, res) => {
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: 'status is required' });

  const { payment, error } = updatePaymentStatus(req.params.id, status);
  if (error) {
    const statusCode = error === 'Payment not found' ? 404 : 400;
    return res.status(statusCode).json({ error });
  }
  res.json(payment);
});

// POST /payments/:id/refund — refund a payment
router.post('/:id/refund', (req, res) => {
  const { payment, error } = refundPayment(req.params.id);
  if (error) {
    const statusCode = error === 'Payment not found' ? 404 : 400;
    return res.status(statusCode).json({ error });
  }
  res.json(payment);
});

module.exports = router;
