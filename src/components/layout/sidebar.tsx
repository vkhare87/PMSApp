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
  FileSearch,
  ScrollText,
  BarChart3,
  Building2,
  Microscope,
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
    { label: "Director Review", href: "/director", icon: Building2 },
  ],
  ADMINISTRATOR: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Administration", href: "/admin", icon: Settings },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Cycles", href: "/admin/cycles", icon: Calendar },
    { label: "Assignments", href: "/admin/assignments", icon: UserPlus },
    { label: "Report Tracker", href: "/admin/reports", icon: FileSearch },
  ],
  SUPER_ADMIN: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Administration", href: "/admin", icon: Settings },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Cycles", href: "/admin/cycles", icon: Calendar },
    { label: "Assignments", href: "/admin/assignments", icon: UserPlus },
    { label: "Report Tracker", href: "/admin/reports", icon: FileSearch },
    { label: "Reminders", href: "/admin/reminders", icon: Bell },
    { label: "Audit Logs", href: "/admin/audit-logs", icon: ScrollText },
    { label: "Score Overview", href: "/admin/scores", icon: BarChart3 },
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

  // Derive initials for avatar
  const initials = (user.name ?? "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <aside className="w-64 h-screen fixed left-0 top-0 flex flex-col bg-gradient-to-b from-[#0f2044] to-[#1a3a6b] text-white shadow-xl">
      {/* Branding */}
      <div className="px-6 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-400/20 text-teal-300 flex-shrink-0">
            <Microscope className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-teal-300 tracking-widest uppercase leading-none mb-0.5">
              CSIR-AMPRI
            </p>
            <h1 className="text-sm font-bold text-white leading-tight truncate">
              Performance Monitoring
            </h1>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-teal-400/20 text-teal-300 shadow-sm"
                  : "text-white/70 hover:bg-white/8 hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 flex-shrink-0",
                  isActive ? "text-teal-300" : "text-white/50"
                )}
              />
              <span className="truncate">{item.label}</span>
              {isActive && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-teal-400 flex-shrink-0" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="px-3 py-4 border-t border-white/10 space-y-0.5">
        {/* User card */}
        <div className="flex items-center gap-3 px-3 py-2.5 mb-2 rounded-lg bg-white/5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-500 text-white text-xs font-bold flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate leading-tight">
              {user.name ?? "User"}
            </p>
            {user.designation && (
              <p className="text-xs text-white/50 truncate leading-tight">
                {user.designation}
              </p>
            )}
          </div>
        </div>

        <Link
          href="/notifications"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
            pathname === "/notifications"
              ? "bg-teal-400/20 text-teal-300"
              : "text-white/70 hover:bg-white/8 hover:text-white"
          )}
        >
          <Bell className="h-4 w-4 flex-shrink-0 text-white/50" />
          Notifications
        </Link>

        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-white/70 hover:bg-white/8 hover:text-white w-full text-left"
        >
          <LogOut className="h-4 w-4 flex-shrink-0 text-white/50" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
