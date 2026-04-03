const { kafka } = require('kafkajs');
const kafka = new kafka({
    clientId: 'identity-service',
    brokers: [process.env.KAFKA_BROKER],
});
const producer = kafka.producer();
let isConnected = false;
const connectProducer = async()=>{
    if(!isConnected){
        await producer.connect();
        isConnected = true;
        console.log('Kafka Producer connected (identity-service)');
    }
};
    /**
    * @param {string} topic
    * @param {object} payload
    */
   const publishEvent = async(topic,payload)=>{
    try{
        await connectProducer();
        await producer.send({
            topic,
            message:[
                { key: payload.userId?.toString(), values: JSON.stringify(payload)},
           ],
        });
        console.log(`Event published: ${topic}`);
    }
    catch (err){
        console.error(`Kafka publish failed [${topic}]:`, err.message);
    }
   };
    module.exports = {publishEvent};