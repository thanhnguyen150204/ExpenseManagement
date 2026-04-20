import axiosClient from './axiosClient';

export const notificationService = {
  getAll: async () => {
    const response = await axiosClient.get('/api/notifications');
    return response.data;
  },

  getUnreadCount: async () => {
    const response = await axiosClient.get('/api/notifications/unread-count');
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await axiosClient.put(`/api/notifications/read/${id}`);
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await axiosClient.put('/api/notifications/read-all');
    return response.data;
  },

  delete: async (id) => {
    const response = await axiosClient.delete(`/api/notifications/${id}`);
    return response.data;
  },
};

export default notificationService;
