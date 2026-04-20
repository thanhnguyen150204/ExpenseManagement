const jwt = require("jsonwebtoken");
const pool= require('../db');

const JWT_SECRET = process.env.JWT_SECRET ;

async function authMiddleware(req, res, next){
    const authHeader = req.headers.authorization;
    if(!authHeader || !authHeader.startsWith('Bearer ')){
        return res.status(401).json({error: 'Acess token is required'})

    }
    const token = authHeader.split(' ')[1];
    try{
        const decoded = jwt.verify(token, JWT_SECRET)
        const[blacklist] = await pool.query(
            'SELECT id FROM token_blacklist WHERE token = ?', [token]
        );
        if(blacklist.length>0){
            return res.status(401).json({error: 'Token has been revoked. (logged out)'});
        }
        req.user = decoded;
        next();
    }
    catch( err ){
        return res.status(401).json({error: 'Invalid or expired token'});
    }
}
module.exports = authMiddleware;