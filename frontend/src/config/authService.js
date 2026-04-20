import axiosClient from "./axiosClient";

export const authService = {
  login: async (email, password) => {
    const response = await axiosClient.post("/api/auth/login", {
      email,
      password,
    });
    const { accessToken, refreshToken, user } = response.data;

    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("user", JSON.stringify(user));

    return response.data;
  },

  register: async (email, password, name) => {
    const response = await axiosClient.post("/api/auth/register", {
      email,
      password,
      name,
    });
    const { token, user } = response.data;

    localStorage.setItem("accessToken", token);
    localStorage.setItem("user", JSON.stringify(user));

    return response.data;
  },

  logout: async () => {
    try {
      await axiosClient.post("/api/auth/logout");
    } catch (err) {
      console.warn("Server logout failed:", err.message);
    }
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
  },

  getMe: async () => {
    const response = await axiosClient.get("/api/auth/me");
    return response.data;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem("accessToken");
  },

  getUser: () => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  },
};

export default authService;
