const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const pool = require('../db');
const authMiddleware = require('../middleware/auth');
const {publishEvent} = require('../kafka/producer');
// Router looks like mini app - group routes together
const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

router.post('/register', async (req, res) => {
    try {
        const { email, password, name } = req.body;
        if (!email || !password || !name) {
            return res.status(400).json({ error: 'Email, password, name is required' });
        }
        const [existingUsers] = await pool.query(
            'SELECT * FROM users WHERE email = ?', [email]
        );
        if (existingUsers.length > 0) {
            return res.status(409).json({ error: 'Email already registered' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const userId = uuidv4();
        await pool.query(
            'INSERT INTO users (id, email, password, name) VALUES (?,?,?,?)', [userId, email, hashedPassword, name]);
        await publishEvent('user.registered', {userId,email,name});
        const token = jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: '24h' });
        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: { id: userId, email, name }
        });

    }
    catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});


router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });

        }
        const [users] = await pool.query(
            'SELECT * FROM users WHERE email = ?', [email]
        );
        if (users.length === 0) {
            return res.status(401).json({error: 'Invalid email or password'});
        }
        const user = users[0];
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid){
            return res.status(401).json({error: 'Invalid email or password'});
        
        }
        const accessToken = jwt.sign({userId: user.id, email: user.email}, JWT_SECRET, {expiresIn: '1h'});
        const refreshToken = jwt.sign({userId: user.id, email: user.email, type: 'refresh'}, JWT_SECRET, {expiresIn: '7d'});
        res.json({
            message: 'login successful',
            accessToken,
            refreshToken,
            user:{
                id: user.id,
                email: user.email,
                name: user.name,
                avatar_url: user.avatar_url
            }

        });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.post('/refresh', async (req, res) =>{
    try{
        const {refreshToken} = req.body;
        if(!refreshToken){
            return res.status(400).json({error: 'Refreesh token is required'});
        }
        const decode = jwt.verify(refreshToken, JWT_SECRET);
        if(decode.type !== 'refresh'){
            return res.status(401).json({error: 'Invalid refresh token '});
        }
        const [users] = await pool.query(
            'SELECT id, email FROM users WHERE id = ?', [decode.userId]
        );
        if(users.length ===0){
            return res.status(401).json({error: 'User not found'});
        }
        const user = users[0];
        const newAccessToken = jwt.sign({
            userId: user.id, email: user.email}, JWT_SECRET, {expiresIn: '1h'}
        );
        res.json({accessToken : newAccessToken});
    }
    catch(error){
        return res.status(401).json({error: 'Invalid or exprired refesh token'});
    }
})

router.get('/me', authMiddleware, async (req,res) => {
    try{
        const [users] = await pool.query(
            'SELECT id, email,name, avatar_url, created_at, updated_at FROM users WHERE id = ?', [req.user.userId]
        );
        if(users.length ===0){
            return res.status(404).json({error: 'Not Found'});
        }
        res.json({user: users[0]});
    } catch (error){
        console.error('Get me error:', error);
        return res.status(500).json({error: 'Internal server error'});
    }
});

router.post('/logout', authMiddleware, async(req,res)=>{
    try{
        const token = req.headers.authorization.split(' ')[1];
        const expiredAt = new Date(req.user.exp*1000);
        await pool.query(
            'INSERT INTO token_blacklist (token, expired_at) VALUES (?,?)',
            [token,expiredAt]
        );
        res.json({message: 'Logged out successfully'});
    }
    catch(error){
        console.error('Logout error:', error);
        res.status(500).json({error: 'Internal server error'});
    }
})

module.exports = router;