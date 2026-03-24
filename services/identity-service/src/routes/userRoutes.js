const express = require('express');
const bcrypt = require('bcrypt');
const pool = require('../db');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

router.put('/:id', authMiddleware, async (req, res) => {
    try{
        const {id} = req.params;
        if(req.user.userId!==id){
            return res.status(403).json({error: 'You can only update your own profile'});
        }
        const {name,avatar_url} = req.body;
        if(!name && !avatar_url){
            return res.status(400).json({ error: 'At least name or avatar_url is required'});
        }
        const update = [];
        const values = [];
        if(name){
            update.push('name = ?');
            values.push(name);
        }
        if(avatar_url){
            update.push('avatar_url=?');
            values.push(avatar_url);

        }
        values.push(id);
        await pool.query(
            `UPDATE users SET ${update.join(', ')} WHERE id = ?`, values 
        );
        const [users] = await pool.query(
            'SELECT id, email,name, avatar_url, created_at, updated_at FROM users WHERE id = ? ',
            [id]
        );
        res.json({message: 'Profile updated', user: users[0]});
    }
    catch (error){
        console.error('Update user error:', error);
        return res.status(500).json({error: 'Internal server error'});
    }
});
router.put('/:id/password', authMiddleware, async (req,res)=>{
    try{
        const {id} = req.params;
        if(req.user.userId !== id ){
            return res.status(403).json({error: 'You can only change your own password'});
        }
        const {currentPassword, newPassword}= req.body;
        if(!currentPassword || !newPassword){
            return res.status(400).json({error: 'Crurrent password and new password is required'});
        }
        if(newPassword.length < 6){
            return res.status(400).json({error: 'New password must be at least 6 characters'});
        }
        const [users] = await pool.query(
            'SELECT password FROM users WHERE id = ?', [id]
        );
        if(users.length === 0){
            return res.status(404).json({error: 'User Not Found'});
        }
        const isValid = await bcrypt.compare(currentPassword, users[0].password);
        if(!isValid){
            return res.status(401).json({error: 'Current password is incorect'});
        
        }
        const hashedNewPassword = await bcrypt.hash(newPassword,10);
        await pool.query(
            'UPDATE users SET password = ? WHERE id =?', [hashedNewPassword,id]
        );
        res.json({message : 'Password changed successfully'});
        
    }
    catch(error){
        console.error('Change password error:', error);
        return res.status(500).json({error: 'Internal server error'});
    }
});
module.exports = router;