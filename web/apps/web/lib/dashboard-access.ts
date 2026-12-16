export type AppRole = "admin" | "operator" | "passenger";

export const dashboardLinks = [
  { href: "/dashboard", label: "Overview", roles: ["admin", "operator", "passenger"] as AppRole[] },
  { href: "/dashboard/users", label: "User roles", roles: ["admin"] as AppRole[] },
  { href: "/dashboard/stations", label: "Stations", roles: ["admin"] as AppRole[] },
  { href: "/dashboard/routes", label: "Routes", roles: ["admin"] as AppRole[] },
  { href: "/dashboard/trains", label: "Trains", roles: ["admin", "operator"] as AppRole[] },
  { href: "/dashboard/tickets", label: "Tickets", roles: ["admin", "operator"] as AppRole[] },
  { href: "/dashboard/schedules", label: "Schedules", roles: ["admin"] as AppRole[] },
  { href: "/dashboard/fares", label: "Fare configuration", roles: ["admin"] as AppRole[] },
  { href: "/dashboard/capacity", label: "Journey capacity", roles: ["admin", "operator"] as AppRole[] },
  { href: "/dashboard/bookings", label: "Bookings", roles: ["admin", "operator"] as AppRole[] },
  { href: "/dashboard/audit-logs", label: "Audit logs", roles: ["admin", "operator"] as AppRole[] },
];

export function normalizeRole(role: unknown): AppRole | null {
  if (role === "admin" || role === "operator" || role === "passenger") return role;
  return null;
}

export function canAccessDashboardPath(role: AppRole | null, pathname: string) {
  if (!role) return false;
  const link = dashboardLinks.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
  if (!link) return false;
  return link.roles.includes(role);
}
