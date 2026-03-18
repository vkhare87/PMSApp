"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  FileText,
  ClipboardCheck,
  Crown,
  Scale,
  Settings,
  Users,
  Calendar,
  UserPlus,
  Bell,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_CONFIG: Record<string, NavItem[]> = {
  SCIENTIST: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "My Reports", href: "/reports", icon: FileText },
  ],
  COLLEGIUM_MEMBER: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Evaluations", href: "/evaluate", icon: ClipboardCheck },
  ],
  COLLEGIUM_CHAIRMAN: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Evaluations", href: "/evaluate", icon: ClipboardCheck },
    { label: "Chairman Review", href: "/chairman", icon: Crown },
  ],
  EMPOWERED_COMMITTEE: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Committee Review", href: "/committee", icon: Scale },
  ],
  ADMINISTRATOR: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Administration", href: "/admin", icon: Settings },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Cycles", href: "/admin/cycles", icon: Calendar },
    { label: "Assignments", href: "/admin/assignments", icon: UserPlus },
  ],
};

interface SidebarProps {
  user: {
    name?: string | null;
    roles: string[];
    designation?: string | null;
  };
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();

  const navItems: NavItem[] = [];
  const seen = new Set<string>();

  for (const role of user.roles) {
    const items = NAV_CONFIG[role];
    if (!items) continue;
    for (const item of items) {
      if (!seen.has(item.href)) {
        seen.add(item.href);
        navItems.push(item);
      }
    }
  }

  return (
    <aside className="w-64 h-screen bg-card border-r fixed left-0 top-0 flex flex-col">
      {/* Branding */}
      <div className="p-6 border-b">
        <h1 className="text-2xl font-bold tracking-tight">PMS</h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="p-4 border-t space-y-1">
        <Link
          href="/notifications"
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
            pathname === "/notifications"
              ? "bg-primary text-primary-foreground"
              : "hover:bg-muted"
          )}
        >
          <Bell className="h-4 w-4" />
          Notifications
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-muted w-full text-left"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
