const { getProduct, deductStock } = require('./grpc-client');

async function test() {
  try {
    console.log('=== Testing gRPC Communication ===');
    
    // Get product
    const product = await getProduct('1');
    console.log('Got product:', product.name, '- Price:', product.price);
    
    // Deduct stock
    const result = await deductStock('1', 2);
    console.log('Deducted stock. New stock:', result.newStock);
    
    console.log('gRPC test successful!');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

test();