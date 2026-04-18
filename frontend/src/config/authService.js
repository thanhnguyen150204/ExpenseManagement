import axiosClient from './axiosClient';

/**
 * Auth Service — handles login, register, logout, and profile
 * All requests go through API Gateway → Identity Service
 */

export const authService = {
  /**
   * POST /api/auth/login
   * @param {string} email
   * @param {string} password
   * @returns {{ accessToken, refreshToken, user }}
   */
  login: async (email, password) => {
    const response = await axiosClient.post('/api/auth/login', { email, password });
    const { accessToken, refreshToken, user } = response.data;

    // Persist tokens & user info
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(user));

    return response.data;
  },

  /**
   * POST /api/auth/register
   * @param {string} email
   * @param {string} password
   * @param {string} name
   * @returns {{ token, user }}
   */
  register: async (email, password, name) => {
    const response = await axiosClient.post('/api/auth/register', { email, password, name });
    const { token, user } = response.data;

    // Register returns a single token (24h), store as accessToken
    localStorage.setItem('accessToken', token);
    localStorage.setItem('user', JSON.stringify(user));

    return response.data;
  },

  /**
   * POST /api/auth/logout
   */
  logout: async () => {
    try {
      await axiosClient.post('/api/auth/logout');
    } catch (err) {
      // Even if server logout fails, clear local state
      console.warn('Server logout failed:', err.message);
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },

  /**
   * GET /api/auth/me — Get current user profile
   */
  getMe: async () => {
    const response = await axiosClient.get('/api/auth/me');
    return response.data;
  },

  /**
   * Check if user is currently authenticated
   */
  isAuthenticated: () => {
    return !!localStorage.getItem('accessToken');
  },

  /**
   * Get stored user info
   */
  getUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
};

export default authService;
