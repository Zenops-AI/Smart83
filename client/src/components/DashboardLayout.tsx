import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  MessageSquare,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface DashboardLayoutProps {
  children: React.ReactNode;
  currentPage?:
    | "dashboard"
    | "discover"
    | "applications"
    | "documents"
    | "messages"
    | "analytics"
    | "settings";
}

/**
 * DashboardLayout Component - Main layout with sidebar navigation and AUTOMAIK branding
 */
export function DashboardLayout({
  children,
  currentPage = "dashboard",
}: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigationItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      href: "/dashboard",
    },
    {
      id: "discover",
      label: "Discover Jobs",
      icon: Briefcase,
      href: "/discover",
    },
    {
      id: "applications",
      label: "Applications",
      icon: FileText,
      href: "/applications",
    },
    { id: "documents", label: "Documents", icon: FileText, href: "/documents" },
    {
      id: "messages",
      label: "Messages",
      icon: MessageSquare,
      href: "/messages",
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: BarChart3,
      href: "/analytics",
    },
    { id: "settings", label: "Settings", icon: Settings, href: "/settings" },
  ];

  const handleNavigate = (href: string) => {
    navigate(href);
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Desktop Sidebar */}
      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        className="hidden md:flex flex-col w-64 bg-sidebar border-r border-sidebar-border fixed left-0 top-0 h-screen z-40"
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-accent/30 bg-gradient-to-br from-sidebar to-sidebar/80">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 via-amber-400 to-amber-600 rounded-lg flex items-center justify-center shadow-lg shadow-amber-500/40">
              <span className="text-sidebar font-bold text-lg">AM</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gradient-rich-gold">
                AUTOMAIK
              </h1>
              <p className="text-xs text-amber-100/70">Smart Job Discovery</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {navigationItems.map(item => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <motion.button
                key={item.id}
                onClick={() => handleNavigate(item.href)}
                whileHover={{ x: 4 }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-sidebar shadow-lg shadow-amber-500/40 font-semibold"
                    : "text-amber-50 hover:bg-accent/15"
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
                {isActive && <ChevronRight size={16} className="ml-auto" />}
              </motion.button>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="border-t border-sidebar-border p-4 space-y-3">
          <div className="px-4 py-3 rounded-lg bg-gradient-to-br from-accent/20 to-accent/10 border border-accent/40">
            <p className="text-xs text-amber-200 uppercase font-semibold">
              Logged in as
            </p>
            <p className="text-sm font-semibold text-amber-50 truncate">
              {user?.name || "User"}
            </p>
            <p className="text-xs text-amber-100/60 truncate">{user?.email}</p>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            size="sm"
            className="w-full gap-2 border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent/10"
          >
            <LogOut size={16} />
            Logout
          </Button>
        </div>
      </motion.aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-sidebar border-b border-sidebar-border px-4 py-3 flex items-center justify-between z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 via-amber-400 to-amber-600 rounded flex items-center justify-center shadow-lg shadow-amber-500/40">
            <span className="text-sidebar font-bold text-sm">AM</span>
          </div>
          <span className="font-bold text-gradient-rich-gold text-sm">
            AUTOMAIK
          </span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 hover:bg-accent/15 rounded-lg transition-colors"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden fixed top-16 left-0 right-0 bg-sidebar border-b border-sidebar-border z-40 max-h-96 overflow-y-auto"
          >
            <nav className="p-4 space-y-2">
              {navigationItems.map(item => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.href)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      isActive
                        ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-sidebar font-semibold"
                        : "text-amber-50 hover:bg-accent/15"
                    }`}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 pt-16 md:pt-0">
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-sidebar/5">
          {children}
        </div>
      </main>
    </div>
  );
}
