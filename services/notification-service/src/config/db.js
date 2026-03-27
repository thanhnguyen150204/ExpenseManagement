const mongoose = require('mongoose');
const MONGO_URL = process.env.MONGO_URL;

async function connectDB(){
    try{
        await mongooes.connect(MONGO_URL);
        console.log('Connect to MonggoDB');
    }
    catch(error){
        console.log('MonggoDB connection error:',error.message);
        console.log('Retrying in 5 seconds...');
        setTimeout(connectDB,5000);
    }
}
module.exports = connectDB;