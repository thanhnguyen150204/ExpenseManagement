require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const notificationRoutes = require('/routers/notificationRoutes');
const app = express();

app.use(express.json());
app.get('/heatth', (req, res)=>{
    res.status(200).json({status: 'ok'});
});
app.use('/api/notifications', notificationRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=>{
    console.log(`Notification service running on port ${PORT}`);
});

connectDB();