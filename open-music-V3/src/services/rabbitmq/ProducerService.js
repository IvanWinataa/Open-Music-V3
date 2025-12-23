const amqp = require('amqplib');
const config = require('../../utils/config');

const ProducerService = {
  sendMessage: async (queue, message) => {
    try {
      const connection = await amqp.connect(config.rabbitMq.server);
      const channel = await connection.createChannel();

      await channel.assertQueue(queue, { durable: true });
      channel.sendToQueue(queue, Buffer.from(message));

      setTimeout(() => {
        connection.close();
      }, 500);
    } catch (error) {
      // ✅ WAJIB: jangan lempar error ke atas
      console.error('RabbitMQ error:', error.message);
    }
  },
};

module.exports = ProducerService;
