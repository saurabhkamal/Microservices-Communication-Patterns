const { Kafka } = require('kafkajs');

const kafka = new Kafka({
  clientId: 'notification-service',
  brokers: ['localhost:9092']
});

const consumer = kafka.consumer({ groupId: 'notification-group' });

const startNotificationService = async () => {
  await consumer.connect();
  await consumer.subscribe({ topic: 'order-events' });
  
  console.log('[Notification Service] Listening for order events...');
  
  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      const event = JSON.parse(message.value.toString());
      
      if (event.eventType === 'order.created') {
        console.log(`[Notification Service] Sending email for order ${event.orderId} to user ${event.userId}`);
        // Simulate sending email
        console.log(`✉️  Email sent: "Order ${event.orderId} confirmed!"`);
      }
    }
  });
};

startNotificationService().catch(console.error);