const IDENTITY_SERVICE_URL =
  process.env.IDENTITY_SERVICE_URL || "http://identity-service:5000";
const TRANSACTION_SERVICE_URL =
  process.env.TRANSACTION_SERVICE_URL || "http://transaction-service:5000";
const BUDGET_SERVICE_URL =
  process.env.BUDGET_SERVICE_URL || "http://budget-service:5000";
const REPORT_SERVICE_URL =
  process.env.REPORT_SERVICE_URL || "http://report-service:5000";
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://ai-service:5005";
const NOTIFICATION_SERVICE_URL =
  process.env.NOTIFICATION_SERVICE_URL || "http://notification-service:5000";

const ROUTES = [
  {
    path: "/api/auth",
    target: IDENTITY_SERVICE_URL,
    pathRewrite: { "^/api/auth": "/auth" },
    public: true,
  },
  {
    path: "/api/users",
    target: IDENTITY_SERVICE_URL,
    pathRewrite: { "^/api/users": "/users" },
    public: false,
  },
  {
    path: "/api/transactions",
    target: TRANSACTION_SERVICE_URL,
    pathRewrite: { "^/api/transactions": "/transactions" },
    public: false,
  },
  {
    path: "/api/categories",
    target: TRANSACTION_SERVICE_URL,
    pathRewrite: { "^/api/categories": "/categories" },
    public: false,
  },
  {
    path: "/api/budgets",
    target: BUDGET_SERVICE_URL,
    pathRewrite: { "^/api/budgets": "/budgets" },
    public: false,
  },
  {
    path: "/api/reports",
    target: REPORT_SERVICE_URL,
    pathRewrite: { "^/api/reports": "/reports" },
    public: false,
  },
  {
    path: "/api/ai",
    target: AI_SERVICE_URL,
    public: false,
  },
  {
    path: "/api/notifications",
    target: NOTIFICATION_SERVICE_URL,
    pathRewrite: { "^/api/notifications": "/api/notifications" },
    public: false,
  },
];

export default ROUTES;
