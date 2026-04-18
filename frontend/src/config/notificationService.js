import axiosClient from './axiosClient';

export const notificationService = {
  /**
   * @returns {{ data: Notification[], unread_count: number }}
   */
  getAll: async () => {
    const response = await axiosClient.get('/api/notifications');
    return response.data;
  },

  /**
   * @returns {{ unread_count: number }}
   */
  getUnreadCount: async () => {
    const response = await axiosClient.get('/api/notifications/unread-count');
    return response.data;
  },

  /**
   * @param {string} id
   */
  markAsRead: async (id) => {
    const response = await axiosClient.put(`/api/notifications/read/${id}`);
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await axiosClient.put('/api/notifications/read-all');
    return response.data;
  },

  /**
   * @param {string} id
   */
  delete: async (id) => {
    const response = await axiosClient.delete(`/api/notifications/${id}`);
    return response.data;
  },
};

export default notificationService;
