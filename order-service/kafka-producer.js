const { Kafka } = require('kafkajs');

const kafka = new Kafka({
  clientId: 'order-service',
  brokers: ['localhost:9092']
});

const producer = kafka.producer();

const publishOrderEvent = async (orderId, userId, productId, quantity, totalPrice) => {
  await producer.connect();
  
  const event = {
    eventType: 'order.created',
    orderId,
    userId,
    productId,
    quantity,
    totalPrice,
    timestamp: new Date().toISOString()
  };
  
  await producer.send({
    topic: 'order-events',
    messages: [
      {
        key: orderId,
        value: JSON.stringify(event)
      }
    ]
  });
  
  console.log('[Kafka Producer] Published order.created event:', orderId);
  
  await producer.disconnect();
};

module.exports = { publishOrderEvent };