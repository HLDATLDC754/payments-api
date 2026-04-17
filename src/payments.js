const { v4: uuidv4 } = require('uuid');

const payments = new Map();

const VALID_CURRENCIES = ['USD', 'EUR', 'GBP', 'ZAR'];
const VALID_STATUSES = ['pending', 'completed', 'failed', 'refunded'];

function validatePaymentInput({ amount, currency, description }) {
  if (typeof amount !== 'number' || amount <= 0) {
    return 'amount must be a positive number';
  }
  if (!VALID_CURRENCIES.includes(currency)) {
    return `currency must be one of: ${VALID_CURRENCIES.join(', ')}`;
  }
  if (!description || typeof description !== 'string' || description.trim().length === 0) {
    return 'description is required';
  }
  return null;
}

function createPayment({ amount, currency, description }) {
  const error = validatePaymentInput({ amount, currency, description });
  if (error) return { error };

  const payment = {
    id: uuidv4(),
    amount,
    currency,
    description: description.trim(),
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  payments.set(payment.id, payment);
  return { payment };
}

function getPayment(id) {
  const payment = payments.get(id);
  if (!payment) return { error: 'Payment not found' };
  return { payment };
}

function listPayments({ status, limit = 20, offset = 0 } = {}) {
  let results = Array.from(payments.values());

  if (status) {
    if (!VALID_STATUSES.includes(status)) {
      return { error: `status must be one of: ${VALID_STATUSES.join(', ')}` };
    }
    results = results.filter(p => p.status === status);
  }

  results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return {
    total: results.length,
    limit,
    offset,
    payments: results.slice(offset, offset + limit),
  };
}

function updatePaymentStatus(id, status) {
  const payment = payments.get(id);
  if (!payment) return { error: 'Payment not found' };
  if (!VALID_STATUSES.includes(status)) {
    return { error: `status must be one of: ${VALID_STATUSES.join(', ')}` };
  }

  const transitions = {
    pending: ['completed', 'failed'],
    completed: ['refunded'],
    failed: [],
    refunded: [],
  };

  if (!transitions[payment.status].includes(status)) {
    return { error: `Cannot transition from '${payment.status}' to '${status}'` };
  }

  payment.status = status;
  payment.updatedAt = new Date().toISOString();
  payments.set(id, payment);
  return { payment };
}

function refundPayment(id) {
  return updatePaymentStatus(id, 'refunded');
}

module.exports = { createPayment, getPayment, listPayments, updatePaymentStatus, refundPayment };
