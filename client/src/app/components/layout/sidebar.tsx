import { Home, BookOpen, BarChart2, Users, Settings, FileText, ClipboardList, Bell } from "lucide-react";
import { Link, useLocation } from "react-router";
import { cn } from "../../../lib/utils";

interface SidebarProps {
  role: "student" | "admin";
}

export function Sidebar({ role }: SidebarProps) {
  const location = useLocation();

  const studentLinks = [
    { href: "/student/dashboard", label: "Tableau de bord", icon: Home },
    { href: "/student/courses", label: "Mes cours", icon: BookOpen },
    { href: "/student/progress", label: "Ma progression", icon: BarChart2 },
    { href: "/notifications", label: "Notifications", icon: Bell },
  ];

  const adminLinks = [
    { href: "/admin/dashboard", label: "Tableau de bord", icon: Home },
    { href: "/admin/users", label: "Utilisateurs", icon: Users },
    { href: "/admin/courses", label: "Cours", icon: BookOpen },
    { href: "/admin/lesson-editor", label: "Leçons", icon: FileText },
    { href: "/admin/quiz-creator", label: "QCM", icon: ClipboardList },
  ];

  const links = role === "student" ? studentLinks : adminLinks;

  return (
    <aside className="fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-64 border-r border-border bg-sidebar">
      <nav className="flex flex-col gap-1 p-4">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.href;

          return (
            <Link
              key={link.href}
              to={link.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 transition-colors",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
