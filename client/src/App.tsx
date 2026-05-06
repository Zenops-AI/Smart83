import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "./contexts/ThemeContext";
import ErrorBoundary from "./components/ErrorBoundary";
import { CollapsibleSidebar } from "@/components/CollapsibleSidebar";
import JobDiscovery from "@/pages/JobDiscovery";
import Login from "@/pages/Login";
import SignUp from "@/pages/SignUp";
import { DocumentVault, type Document } from "@/components/DocumentVault";
import {
  ApplicationTracker,
  type Application,
} from "@/components/ApplicationTracker";
import { Z83ProfileEditor } from "@/components/Z83ProfileEditor";
import { useOutbox } from "@/hooks/useOutbox";
import { toast } from "sonner";
import type { Z83Profile } from "@/types/z83";
import SecurityPrivacy from "@/pages/SecurityPrivacy";
import Settings from "@/pages/Settings";
import SupportHelp from "@/pages/SupportHelp";
import { AnalyticsDashboard } from "@/pages/AnalyticsDashboard";
import AdminDashboard from "@/pages/AdminDashboard";
import EmployerDashboard from "@/pages/EmployerDashboard";
import GovernmentDashboard from "@/pages/GovernmentDashboard";

type Page =
  | "discovery"
  | "profile"
  | "applications"
  | "security"
  | "settings"
  | "support"
  | "analytics"
  | "saved-jobs"
  | "login"
  | "signup"
  | "admin"
  | "employer"
  | "government";

/**
 * Smart83 Enhanced - Main App Component
 *
 * Combines smart83-frontend's Civic Minimalism design with advanced features:
 * - Offline-first with Outbox Pattern
 * - Real-time job data from JSearch API with fallback
 * - Z83 profile vault with biometric security
 * - AI-powered job matching and career suggestions
 * - Multi-language support (i18n)
 * - Real-time employer messaging
 * - Advanced analytics dashboard
 */
function Router() {
  const [currentPage, setCurrentPage] = useState<Page>("discovery");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [profile, setProfile] = useState<Z83Profile>({
    id: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    identity: {
      surname: "",
      firstNames: "",
      dateOfBirth: "",
      identityNumber: "",
      race: "",
      gender: "",
      disabilityStatus: false,
      saCitizenship: true,
      workPermit: false,
      criminalRecord: false,
      dismissalStatus: false,
    },
    contact: {
      preferredMethod: "",
      contactNumber: "",
      emailAddress: "",
      postalAddress: "",
    },
    languages: [],
    qualifications: [],
    workExperience: [],
    references: [],
    declaration: { accepted: false },
    completionPercentage: 0,
  });

  const [applications, setApplications] = useState<Application[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const { getPendingCount, syncStatus } = useOutbox();

  // Check if user is logged in on mount
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
      setCurrentPage("login");
    }
  }, []);

  // Render login page
  if (currentPage === "login" || !isLoggedIn) {
    return <Login />;
  }

  // Render signup page
  if (currentPage === "signup") {
    return <SignUp />;
  }

  // Render admin dashboard
  if (currentPage === "admin") {
    return <AdminDashboard />;
  }

  // Render employer dashboard
  if (currentPage === "employer") {
    return <EmployerDashboard />;
  }

  // Render government dashboard
  if (currentPage === "government") {
    return <GovernmentDashboard />;
  }

  // Render discovery page with JobDiscovery component
  if (currentPage === "discovery") {
    return <JobDiscovery />;
  }

  // Render profile page
  if (currentPage === "profile") {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 overflow-auto">
          <div className="max-w-4xl mx-auto p-6">
            <h1 className="text-3xl font-serif font-bold text-foreground mb-6">
              My Profile & Documents
            </h1>

            {/* Z83 Profile Editor */}
            <div className="mb-8">
              <Z83ProfileEditor profile={profile} onUpdate={setProfile} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render applications page
  if (currentPage === "applications") {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 overflow-auto">
          <div className="max-w-4xl mx-auto p-6">
            <h1 className="text-3xl font-serif font-bold text-foreground mb-6">
              My Applications
            </h1>

            <ApplicationTracker applications={applications} />
          </div>
        </div>
      </div>
    );
  }

  // Render security page
  if (currentPage === "security") {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 overflow-auto">
          <SecurityPrivacy />
        </div>
      </div>
    );
  }

  // Render settings page
  if (currentPage === "settings") {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 overflow-auto">
          <Settings />
        </div>
      </div>
    );
  }

  // Render support page
  if (currentPage === "support") {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 overflow-auto">
          <SupportHelp />
        </div>
      </div>
    );
  }

  // Render analytics page
  if (currentPage === "analytics") {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 overflow-auto">
          <AnalyticsDashboard />
        </div>
      </div>
    );
  }

  // Default: render discovery page
  return <JobDiscovery />;
}

export default function App() {
  return (
    <ThemeProvider defaultTheme="light">
      <TooltipProvider>
        <ErrorBoundary>
          <Router />
          <Toaster />
        </ErrorBoundary>
      </TooltipProvider>
    </ThemeProvider>
  );
}
