import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Briefcase,
  FileText,
  Shield,
  Archive,
  Bell,
  HelpCircle,
  Lock,
  Settings,
  LogOut,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface CollapsibleSidebarProps {
  currentPage:
    | "discovery"
    | "profile"
    | "applications"
    | "security"
    | "settings"
    | "support"
    | "analytics";
  onNavigate: (
    page:
      | "discovery"
      | "profile"
      | "applications"
      | "security"
      | "settings"
      | "support"
      | "analytics"
  ) => void;
  profile?: any;
  pendingSyncCount?: number;
  syncStatus?: "idle" | "syncing" | "error";
  profileCompleteness?: number;
  isVerified?: boolean;
  userName?: string;
  userInitials?: string;
  pendingSync?: number;
}

/**
 * Smart83 Collapsible Sidebar
 *
 * Design Philosophy: Civic Minimalism
 * - Fully collapsible with smooth animation
 * - User identity block at top
 * - Primary navigation (core app flows)
 * - Secondary actions (low frequency)
 * - System & trust section (bottom)
 * - No gamification, ads, or unnecessary UI
 */
export function CollapsibleSidebar({
  currentPage,
  onNavigate,
  profileCompleteness,
  isVerified,
  userName,
  userInitials,
  pendingSync,
}: CollapsibleSidebarProps) {
  const [isOpen, setIsOpen] = useState(true);

  const primaryNavItems = [
    {
      id: "discovery" as const,
      label: "Discover Jobs",
      icon: Briefcase,
      description: "Swipe through job opportunities",
      badge: (pendingSync ?? 0) > 0 ? pendingSync : null,
    },
    {
      id: "applications" as const,
      label: "My Applications",
      icon: FileText,
      description: "Track application statuses",
    },
  ];

  const secondaryNavItems = [
    {
      id: "analytics" as const,
      label: "Analytics",
      icon: TrendingUp,
      description: "Job search insights",
    },
    {
      id: "saved",
      label: "Saved Jobs",
      icon: Archive,
      description: "Bookmarked opportunities",
    },
    {
      id: "notifications",
      label: "Notifications",
      icon: Bell,
      description: "System alerts and updates",
    },
  ];

  const systemItems = [
    {
      id: "profile",
      label: "My Profile & Documents",
      icon: Shield,
      description: "Z83 profile and document vault",
    },
    {
      id: "security",
      label: "Security & Privacy",
      icon: Lock,
      description: "Data protection and POPIA",
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
      description: "Preferences and accessibility",
    },
    {
      id: "help",
      label: "Support & Help",
      icon: HelpCircle,
      description: "FAQ and support",
    },
  ];

  const renderNavItem = (
    item:
      | (typeof primaryNavItems)[0]
      | (typeof secondaryNavItems)[0]
      | (typeof systemItems)[0],
    isActive: boolean = false
  ) => {
    const itemWithBadge = item as (typeof primaryNavItems)[0];
    const Icon = item.icon;

    if (!isOpen) {
      return (
        <Tooltip key={item.id}>
          <TooltipTrigger asChild>
            <button
              onClick={() => {
                if (
                  "id" in item &&
                  (item.id === "discovery" ||
                    item.id === "applications" ||
                    item.id === "analytics" ||
                    item.id === "saved" ||
                    item.id === "profile" ||
                    item.id === "security" ||
                    item.id === "settings" ||
                    item.id === "help")
                ) {
                  const pageMap: Record<string, any> = {
                    discovery: "discovery",
                    applications: "applications",
                    analytics: "analytics",
                    saved: "saved-jobs",
                    profile: "profile",
                    security: "security",
                    settings: "settings",
                    help: "support",
                  };
                  onNavigate(pageMap[item.id]);
                }
              }}
              className={`w-full flex items-center justify-center h-12 rounded-md transition-all relative ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              <Icon className="w-5 h-5" />
              {itemWithBadge.badge && (
                <span className="absolute top-1 right-1 inline-flex items-center justify-center w-4 h-4 text-xs font-bold text-white bg-primary rounded-full">
                  {itemWithBadge.badge}
                </span>
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent side="right" className="ml-2">
            <p className="font-sans text-sm">{item.label}</p>
            <p className="text-xs text-muted-foreground">{item.description}</p>
          </TooltipContent>
        </Tooltip>
      );
    }

    return (
      <button
        key={item.id}
        onClick={() => {
          if (
            "id" in item &&
            (item.id === "discovery" ||
              item.id === "applications" ||
              item.id === "analytics" ||
              item.id === "saved" ||
              item.id === "profile" ||
              item.id === "security" ||
              item.id === "settings" ||
              item.id === "help")
          ) {
            const pageMap: Record<string, any> = {
              discovery: "discovery",
              applications: "applications",
              analytics: "analytics",
              saved: "saved-jobs",
              profile: "profile",
              security: "security",
              settings: "settings",
              help: "support",
            };
            onNavigate(pageMap[item.id]);
          }
        }}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-md transition-all relative ${
          isActive
            ? "bg-primary/10 text-primary font-medium"
            : "text-foreground hover:bg-secondary"
        }`}
      >
        <Icon className="w-5 h-5 flex-shrink-0" />
        <div className="flex-1 text-left">
          <p className="text-sm font-sans font-medium">{item.label}</p>
          <p className="text-xs text-muted-foreground">{item.description}</p>
        </div>
        {itemWithBadge.badge && (
          <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-primary rounded-full">
            {itemWithBadge.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <aside
      className={`bg-card border-r border-border flex flex-col transition-all duration-300 ${
        isOpen ? "w-72" : "w-20"
      } sticky top-0 h-screen overflow-y-auto`}
    >
      {/* Header with Toggle */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        {isOpen && (
          <h1 className="text-xl font-serif font-bold text-foreground">
            Smart83
          </h1>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          className="h-8 w-8 p-0"
        >
          {isOpen ? (
            <ChevronLeft className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </Button>
      </div>

      {/* User Identity Block */}
      <div
        className={`p-4 border-b border-border ${!isOpen && "flex justify-center"}`}
      >
        <div className={`flex items-center gap-3 ${!isOpen && "flex-col"}`}>
          {/* Avatar */}
          <div className="w-12 h-12 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-primary">
              {userInitials}
            </span>
          </div>

          {isOpen && (
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-sm font-sans font-medium text-foreground">
                  {userName}
                </p>
                {isVerified && (
                  <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                )}
              </div>

              {/* Profile Completeness Ring */}
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <Progress value={profileCompleteness} className="h-1.5" />
                </div>
                <span className="text-xs font-sans font-medium text-muted-foreground">
                  {profileCompleteness}%
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        <div className="space-y-2">
          {primaryNavItems.map(item => (
            <div key={item.id}>
              {renderNavItem(item, currentPage === item.id)}
            </div>
          ))}
        </div>

        {/* Divider */}
        {isOpen && <div className="my-4 border-t border-border" />}

        {/* Secondary Actions */}
        <div className="space-y-2">
          {isOpen && (
            <p className="text-xs font-sans font-bold text-muted-foreground uppercase tracking-wide px-2 py-1">
              Secondary
            </p>
          )}
          {secondaryNavItems.map(item => renderNavItem(item))}
        </div>
      </nav>

      {/* System & Trust Section */}
      <div className="p-4 space-y-2 border-t border-border">
        {isOpen && (
          <p className="text-xs font-sans font-bold text-muted-foreground uppercase tracking-wide px-2 py-1">
            System
          </p>
        )}

        {systemItems.map(item => renderNavItem(item))}

        {/* Sign Out */}
        <Button
          variant="ghost"
          size="sm"
          className={`w-full justify-start font-sans text-sm mt-4 ${
            !isOpen && "justify-center"
          }`}
        >
          <LogOut className="w-4 h-4 mr-2" />
          {isOpen && "Sign Out"}
        </Button>

        {/* Version */}
        {isOpen && (
          <p className="text-xs text-muted-foreground text-center pt-2 border-t border-border">
            v1.0.0
          </p>
        )}
      </div>
    </aside>
  );
}
