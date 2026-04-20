require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const notificationRoutes = require('./routes/notificationRoutes');
const {startConsumer, stopConsumer} = require('./kafka/consummer');
const app = express();

app.use(express.json());
app.get('/health', (req, res)=>{
    res.status(200).json({status: 'ok'});
});
app.use('/api/notifications', notificationRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=>{
    console.log(`Notification service running on port ${PORT}`);
});

connectDB();
startConsumer();
//while docker stop container, it sends sigterm -> to handle kafka cosumer
process.on('SIGTERM',async()=>{
    await stopConsumer();
    process.exit(0);
});