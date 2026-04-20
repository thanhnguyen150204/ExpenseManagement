const Notification = require('../models/Notification');
const TOPICS = require('../kafka/topics');
const notificationHandler = async(topic, payload)=>{
    let notificationData = null;
    switch(topic){
        case TOPICS.USER_REGISTERED:
            notificationData = {
                user_id: payload.userId,
                type: 'daily_reminder',
                title: "Chào mừng bạn!",
                message:`Xin chào ${payload.email}! Tài khoản được tạo thành công.`,
                data: { email: payload.email},
            };
            break;
        case TOPICS.BUDGET_ALERT:
            notificationData = {
                user_id: payload.userId,
                type:"budget_alert",
                title:'Cảnh báo ngân sách',
                message: `Bạn đã dùng ${payload.percentage}% ngân sách "${payload.budgetName}".`,
                data: {
                    budgetId: payload.budgetId,
                    budgetName: payload.budgetName,
                    percentage: payload.percentage,
                    spent: payload.spent,
                    limit: payload.limit,
                },
            };
            break 
        case TOPICS.AI_INSIGHT:
            notificationData = {
                user_id : payload.userId,
                type: 'ai_insight',
                title: 'Phân tích AI mới',
                message: payload.summary,
                data: {
                 insightId: payload.insightId   
                },
            };
            break
            default:
                console.warn(`unknown topic received: ${topic}`);
                return;
    }
    const notification  = new Notification(notificationData);
    await notification.save();
    console.log(`Notification saved for user [${notificationData.user_id}]`);
};
module.exports = notificationHandler;