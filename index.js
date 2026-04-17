const express = require('express');
const paymentsRouter = require('./src/routes');
const fxRouter = require('./src/fxRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/payments', paymentsRouter);
app.use('/fx', fxRouter);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => console.log(`Payments API running on port ${PORT}`));

module.exports = app;
