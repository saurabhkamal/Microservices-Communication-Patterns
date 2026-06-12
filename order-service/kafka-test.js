const { publishOrderEvent } = require('./kafka-producer');

async function test() {
  console.log('=== Testing Kafka Event-Driven Communication ===');
  
  // Publish events
  await publishOrderEvent('ORD-001', 'user-1', '1', 2, 1998);
  await publishOrderEvent('ORD-002', 'user-2', '2', 5, 145);
  
  console.log('Events published!');
  console.log('Check notification-service and inventory-service terminals...');
  
  process.exit(0);
}

test().catch(console.error);