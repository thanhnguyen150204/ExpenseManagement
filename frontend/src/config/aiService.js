import axiosClient from "./axiosClient";

const AI_BASE = "/api/ai";

const aiService = {
  chat: (user_id, message) =>
    axiosClient
      .post(`${AI_BASE}/chat`, { user_id, message })
      .then((r) => r.data),

  analyze: (user_id, month, year) =>
    axiosClient
      .post(`${AI_BASE}/analyze`, { user_id, month, year })
      .then((r) => r.data),

  predict: (user_id, months_history = 3) =>
    axiosClient
      .post(`${AI_BASE}/predict`, { user_id, months_history })
      .then((r) => r.data),

  categorize: (description) =>
    axiosClient
      .post(`${AI_BASE}/categorize`, { description })
      .then((r) => r.data),

  getHistory: (user_id) =>
    axiosClient
      .get(`${AI_BASE}/history/chat?user_id=${user_id}`)
      .then((r) => r.data),
};

export default aiService;
