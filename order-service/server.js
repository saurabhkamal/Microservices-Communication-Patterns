const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

// Mock database
const orders = [];

// REST API: Create order
app.post('/api/orders', async (req, res) => {
  const { userId, productId, quantity } = req.body;
  
  try {
    // Step 1: Call Product Service to get product details
    const productRes = await axios.get(`http://localhost:3001/api/products/${productId}`);
    const product = productRes.data;
    
    console.log(`[Order Service] Got product: ${product.name}`);
    
    // Step 2: Call Product Service to deduct stock
    const deductRes = await axios.post('http://localhost:3001/api/deduct-stock', {
      productId,
      quantity
    });
    
    console.log(`[Order Service] Deducted stock. New stock: ${deductRes.data.newStock}`);
    
    // Step 3: Create order in database
    const order = {
      orderId: `ORD-${Date.now()}`,
      userId,
      productId,
      productName: product.name,
      quantity,
      totalPrice: product.price * quantity,
      status: 'confirmed'
    };
    
    orders.push(order);
    
    res.json({ success: true, order });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// REST API: Get order
app.get('/api/orders/:orderId', (req, res) => {
  const order = orders.find(o => o.orderId === req.params.orderId);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

app.listen(3002, () => console.log('Order Service running on port 3002'));  