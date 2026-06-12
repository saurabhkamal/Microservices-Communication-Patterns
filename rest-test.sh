#!/bin/bash

echo "=== Starting Services ==="
(cd user-service && node server.js) &
USER_PID=$!

(cd product-service && node server.js) &
PRODUCT_PID=$!

(cd order-service && node server.js) &
ORDER_PID=$!

sleep 2

echo "=== Testing REST Communication ==="
echo "User 1 checking out: 2 Laptops"

CHECKOUT_RESPONSE=$(curl -s -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "1",
    "productId": "1",
    "quantity": 2
  }')

echo "$CHECKOUT_RESPONSE"

ORDER_ID=$(echo "$CHECKOUT_RESPONSE" | grep -o '"orderId":"[^"]*"' | grep -o 'ORD-[0-9]*')

echo ""
echo "Getting order details..."
if [ -n "$ORDER_ID" ]; then
  curl -s "http://localhost:3002/api/orders/$ORDER_ID"
else
  echo "Could not extract order ID from checkout response"
fi

echo ""
kill $USER_PID $PRODUCT_PID $ORDER_PID 2>/dev/null
