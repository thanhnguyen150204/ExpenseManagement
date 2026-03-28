const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    id:{
        type: String,
        required: true,
        unique: true
    },
    // id of user receive notification
    user_id:{
        type: String,
        required: true,
        index: true,
    },
    // kind of notification 
    type: {
        type: String,
        required: true,
        enum: ['budget_alert', 'daily_reminder','weekly_summary', 'ai_insight']  // only access values in list
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required:  true
    },
    data: {
        type: Object,
        default: {}
    },
    is_read: {
        type: Boolean,
        default: false 
    }
    }, 
{
    timestamps: {
        createdAt: 'created_at',
        updatedAt: 'updated_at'
    }
});

const Notification = mongoose.model('Notification', notificationSchema);
module.exports = Notification;
