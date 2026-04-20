import axiosClient from '../config/axiosClient';

const CategoryService = {
  getAll: async () => {
    try {
      const { data } = await axiosClient.get('/api/categories');
      if (data.success) return data.data;
      return [];
    } catch (error) {
      console.error('Lỗi lấy danh mục từ API:', error);
      return [];
    }
  }
};

export default CategoryService;
