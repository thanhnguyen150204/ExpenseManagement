const ROUTES = [
  {
    path: "/api/auth",
    target: "http://localhost:5000",
    pathRewrite: { "^/api/auth": "/auth" },
    public: true,
  },
  {
    path: "/api/users",
    target: "http://localhost:5000",
    pathRewrite: { "^/api/users": "/users" },
    public: false,
  },

  {
    path: "/api/transactions",
    target: "http://localhost:5002",
    pathRewrite: { "^/api/transactions": "/transactions" },
    public: false,
  },

  {
    path: "/api/ai",
    target: "http://localhost:5005",
    public: false,
  },
];

export default ROUTES;
