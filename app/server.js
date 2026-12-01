require('dotenv').config();

const express = require('express');
const path = require('node:path');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const products = [
  { id: 'burger', name: 'Classic Burger', price: 120 },
  { id: 'fries', name: 'Golden Fries', price: 35 },
  { id: 'pizza', name: 'Margherita Pizza', price: 100 },
];
const orders = [];
let nextOrderId = 1;

app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; frame-src 'none'; form-action 'self'",
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Cross-Origin-Embedder-Policy': 'require-corp',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
  });
  if (req.path.startsWith('/api/')) res.set('Cache-Control', 'no-store');
  next();
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/api/products', (req, res) => res.json(products));

app.post('/api/coupons/validate', (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
  const subtotal = Number(req.body?.subtotal);
  if (!Number.isFinite(subtotal) || subtotal < 0) {
    return res.status(400).json({ error: 'A non-negative subtotal is required.' });
  }
  if (code !== 'SAVE10') {
    return res.status(404).json({ error: 'Coupon code is not valid.' });
  }
  if (subtotal < 100) {
    return res.status(422).json({ error: 'The minimum subtotal for SAVE10 is 100 EGP.' });
  }
  return res.json({ code, discount: 10 });
});

app.post('/api/orders', (req, res) => {
  const items = req.body?.items;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'At least one cart item is required.' });
  }

  const normalized = [];
  for (const item of items) {
    const product = products.find((candidate) => candidate.id === item?.productId);
    if (!product || !Number.isInteger(item?.quantity) || item.quantity < 1 || item.quantity > 20) {
      return res.status(400).json({ error: 'Cart contains an invalid product or quantity.' });
    }
    normalized.push({ productId: product.id, name: product.name, price: product.price, quantity: item.quantity });
  }

  const subtotal = normalized.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const couponCode = typeof req.body?.couponCode === 'string' ? req.body.couponCode.trim().toUpperCase() : '';
  const discount = couponCode === 'SAVE10' && subtotal >= 100 ? 10 : 0;
  if (couponCode && discount === 0) {
    return res.status(422).json({ error: 'Coupon code is not eligible for this cart.' });
  }
  const deliveryFee = subtotal === 0 || subtotal >= 200 ? 0 : 25;
  const order = {
    id: nextOrderId++,
    items: normalized,
    subtotal,
    discount,
    deliveryFee,
    total: subtotal - discount + deliveryFee,
    paymentMode: 'demo',
  };
  orders.push(order);
  return res.status(201).json(order);
});

app.delete('/api/orders/:id', (req, res) => {
  const expected = process.env.DEMO_TOKEN;
  if (!expected) return res.status(503).json({ error: 'Order cleanup is disabled in this environment.' });
  if (req.get('x-demo-token') !== expected) return res.status(401).json({ error: 'Missing or invalid cleanup token.' });
  const index = orders.findIndex((order) => order.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Order not found.' });
  orders.splice(index, 1);
  return res.status(204).end();
});

app.use(express.static(path.join(__dirname, 'public')));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  return res.status(400).json({ error: 'Request body is invalid.' });
});

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => console.log(`FoodDash listening on http://localhost:${PORT}`));
}

module.exports = { app, products, orders };
