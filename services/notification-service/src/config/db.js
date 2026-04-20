const mongoose = require('mongoose');
const MONGO_URI = process.env.MONGO_URI;

async function connectDB(){
    try{
        await mongoose.connect(MONGO_URI);
        console.log('Connect to MonggoDB');
    }
    catch(error){
        console.log('MonggoDB connection error:',error.message);
        console.log('Retrying in 5 seconds...');
        setTimeout(connectDB,5000);
    }
}
module.exports = connectDB;