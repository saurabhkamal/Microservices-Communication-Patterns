const { Kafka } = require('kafkajs');

const kafka = new Kafka({
  clientId: 'inventory-service',
  brokers: ['localhost:9092']
});

const consumer = kafka.consumer({ groupId: 'inventory-group' });

// Mock inventory
const inventory = { '1': 10, '2': 50, '3': 30 };

const startInventoryService = async () => {
  await consumer.connect();
  await consumer.subscribe({ topic: 'order-events' });
  
  console.log('[Inventory Service] Listening for order events...');
  
  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      const event = JSON.parse(message.value.toString());
      
      if (event.eventType === 'order.created') {
        inventory[event.productId] -= event.quantity;
        console.log(`[Inventory Service] Deducted ${event.quantity} from product ${event.productId}. New stock: ${inventory[event.productId]}`);
      }
    }
  });
};

startInventoryService().catch(console.error);