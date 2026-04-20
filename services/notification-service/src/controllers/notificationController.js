
const Notification = require('../models/Notification');

//send noti - called by service other (Budget,AI)
const sendNotification = async(req, res)=>{
    try{
        const {user_id, type, title, message, data} = req.body;
        if (!user_id || !type || !title || !message){
            return res.status(400).json({error: 'user_id, type, title, and message are required'});
            }
        const notification = new Notification({
            user_id, 
            type, 
            title, 
            message,
            data: data || {}
        });
        await notification.save();
        res.status(201).json({id: notification._id, status: 'sent'});


    }catch(error){
        console.error('Send notification error:', error);
    
    if(error.name == 'ValidationError'){
        return res.status(400).json({error: error.message});
    }
    res.status(500).json({error: 'Internal server error'});
    }
}; 
// get list notification for user
const getNotifications = async(req, res)=>{
    try{
        const user_id = req.user.userId;
        if(!user_id){
            return res.status(400).json({error: 'user_id is required from token'});
        }
        // -1 = DESC, select: hide __v field default of MonggoDB 
        const notification = await Notification.find({user_id}).sort({created_at: -1}).select('-__v'); 
        const unread_count = await Notification.countDocuments({
            user_id,
            is_read: false
        });
        res.json({
            data: notification,
            unread_count
        });

    }catch (error){
        console.error('get notification error', error);
        res.status(500).json({error: 'Internal server error'});
    }
};

const getUnreadCount = async(req,res)=>{
    try{
        const user_id = req.user.userId;
        if(!user_id){
            return res.status(400).json({error: 'user_id is required from token'});
        }   
        const count = await Notification.countDocuments({
            user_id,
            is_read: false
        });
        res.json({unread_count: count}); 
    }catch (error){
        console.error('Unread cout error:', error);
        res.status(500).json({error: 'Internal server error'});
    }
};
// mask as read
const markAsRead = async(req, res)=>{
    try{
        const {id} = req.params;
        const notification = await Notification.findOneAndUpdate(
            { _id: id, user_id: req.user.userId },
            { is_read: true },
            { new : true }
        );
        if(!notification){
            return res.status(404).json({error: 'Notification not found or unauthorized'});
        }
        res.json({success: true, notification});
    }
    catch(error){
        console.error('Mark read error:', error);
        res.status(500).json({error:  'Internal server error'});
    }
};

const markAllAsRead = async( req, res)=>{
    try{
        const user_id = req.user.userId;
        if(!user_id){
            return res.status(400).json({error: 'user_id is required from token'});
        }
        const result = await Notification.updateMany(
            {user_id, is_read: false },{is_read: true}
        );
        res.json({success: true, modifiedCount: result.modifiedCount});
    }
    catch(error){
        console.error('Mask all read error:', error);
        res.status(500).json({error: 'Internal server error'});
    }
};

const deleteNotification = async(req, res)=> {
    try{
        const {id} = req.params;
        const notification = await Notification.findOneAndDelete({ _id: id, user_id: req.user.userId });
        if(!notification){
            return res.status(404).json({error: 'Notification not found'});
        }
        res.json({success: true, message: 'Notification deleted'});
    }
    catch (error){
        console.error('Delete notification error:', error);
        res.status(500).json({error: 'Internal server error'});
    }
};
module.exports = {
    sendNotification,
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
}