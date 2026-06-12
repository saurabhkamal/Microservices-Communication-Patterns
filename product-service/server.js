const express = require('express');
const app = express();
app.use(express.json());

// Mock database
const products = [
  { id: '1', name: 'Laptop', price: 999, stock: 10, sku: 'SKU-001' },
  { id: '2', name: 'Mouse', price: 29, stock: 50, sku: 'SKU-002' },
  { id: '3', name: 'Keyboard', price: 79, stock: 30, sku: 'SKU-003' }
];

// REST API: Get product by ID
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// REST API: Get stock
app.get('/api/stock/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json({ productId: product.id, stock: product.stock });
});

// REST API: Deduct stock
app.post('/api/deduct-stock', (req, res) => {
  const { productId, quantity } = req.body;
  const product = products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  if (product.stock < quantity) return res.status(400).json({ error: 'Insufficient stock' });
  
  product.stock -= quantity;
  res.json({ success: true, newStock: product.stock });
});

app.listen(3001, () => console.log('Product Service running on port 3001'));