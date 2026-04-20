
import { Kafka } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'ai-service',
  brokers: [process.env.KAFKA_BROKER || 'kafka:29092'],
});

const producer = kafka.producer();
let isConnected = false;

const connectProducer = async () => {
  if (!isConnected) {
    await producer.connect();
    isConnected = true;
    console.log('Kafka producer connected (ai-service)');
  }
};

const publishEvent = async (topic, payload) => {
  try {
    await connectProducer();
    await producer.send({
      topic,
      messages: [
        {
          key: payload.userId?.toString(),
          value: JSON.stringify(payload),
        },
      ],
    });
    console.log(`Event published [${topic}]`);
  } catch (err) {
    console.error(`Kafka publish failed [${topic}]:`, err.message);
  }
};

export { publishEvent };
