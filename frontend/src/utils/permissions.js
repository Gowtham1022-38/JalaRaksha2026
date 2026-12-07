export const rolePermissions = {
  ADMIN: ["/sources", "/readings", "/analysis", "/history", "/alerts", "/reports", "/users"],
  OPERATOR: ["/sources", "/readings", "/analysis", "/history", "/alerts"],
  REVIEWER: ["/history", "/alerts", "/reports"],
  VIEWER: ["/sources", "/readings", "/history", "/reports"],
};
