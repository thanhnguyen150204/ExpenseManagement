const { Kafka } = require('kafkajs');
const TOPICS = require('./topics');
const notificationHandler = require('../handlers/notificationHandler');

const kafka = new Kafka({
    clientId: 'notification-service',
    brokers: [process.env.KAFKA_BROKER || 'kafka:29092'],

});
const consumer = kafka.consumer({groupId: 'notification-group'});

const startConsumer = async () => {
    try{
        await consumer.connect();
        console.log('Kafka consumer connected');
        await consumer.subscribe({
            topics:[
                TOPICS.USER_REGISTERED,
                TOPICS.BUDGET_ALERT,
                TOPICS.AI_INSIGHT,
            ],
            fromBeginning:false,
        });
        await consumer.run({
            eachMessage: async ({ topic, message})=>{
                try{
                    const payload = JSON.parse(message.value.toString());
                    console.log(`Received [${topic}]:`, payload);
                    await notificationHandler(topic, payload);
                }catch(err){
                    console.error(`Error processing message from [${topic}]:`, err.message);
                }
            },
        });
    }catch (err){
        console.error('Kafka consumer failed to start:', err.message);
    }
};
const stopConsumer = async() =>{
    await consumer.disconnect();
    console.log('Kafka consumer disconnected');
};
module.exports = {startConsumer, stopConsumer};