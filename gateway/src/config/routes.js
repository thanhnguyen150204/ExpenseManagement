const ROUTES = [
  {
    path: "/api/auth",
    target: "http://localhost:5001",
    pathRewrite: { "^/api/auth": "/auth" },
    public: true,
  },
  {
    path: "/api/users",
    target: "http://localhost:5001",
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
    path: "/api/budgets",
    target: "http://localhost:5003",
    pathRewrite: { "^/api/budgets": "/budgets" },
    public: false,
  },
  {
    path: "/api/reports",
    target: "http://localhost:5004",
    pathRewrite: { "^/api/reports": "/reports" },
    public: false,
  },
  {
    path: "/api/ai",
    target: "http://localhost:5005",
    public: false,
  },
  {
    path: "/api/notifications",
    target: "http://localhost:5006",
    pathRewrite: { "^/api/notifications": "/api/notifications" },
    public: false,
  },
];

export default ROUTES;
