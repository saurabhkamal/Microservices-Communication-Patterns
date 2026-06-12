const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

// Mock database
const users = [
  { id: '1', name: 'Alice', email: 'alice@euron.one' },
  { id: '2', name: 'Bob', email: 'bob@euron.one' }
];

// REST API: User checkout
app.post('/api/checkout', async (req, res) => {
  const { userId, productId, quantity } = req.body;
  
  try {
    // Find user
    const user = users.find(u => u.id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    console.log(`[User Service] User ${user.name} is checking out...`);
    
    // Call Order Service
    const orderRes = await axios.post('http://localhost:3002/api/orders', {
      userId,
      productId,
      quantity
    });
    
    res.json({
      success: true,
      user: user.name,
      order: orderRes.data.order
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => console.log('User Service running on port 3000'));