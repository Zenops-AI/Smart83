import {
  Settings as SettingsIcon,
  Globe,
  Volume2,
  Eye,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";

/**
 * General Settings Page
 *
 * Design Philosophy: Civic Minimalism
 * - Clear preference organization
 * - Accessibility-first approach
 * - Language and localization options
 * - Performance and notification controls
 */
export default function Settings() {
  const [language, setLanguage] = useState("en");
  const [fontSize, setFontSize] = useState("medium");
  const [notifications, setNotifications] = useState(true);
  const [emailDigest, setEmailDigest] = useState("weekly");
  const [darkMode, setDarkMode] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const handleLanguageChange = (value: string) => {
    setLanguage(value);
    toast.success(
      `Language changed to ${value === "en" ? "English" : "Afrikaans"}`
    );
  };

  const handleFontSizeChange = (value: string) => {
    setFontSize(value);
    toast.success(`Font size changed to ${value}`);
  };

  const handleNotificationsToggle = () => {
    setNotifications(!notifications);
    toast.success(
      notifications ? "Notifications disabled" : "Notifications enabled"
    );
  };

  const handleDarkModeToggle = () => {
    setDarkMode(!darkMode);
    toast.success(darkMode ? "Dark mode disabled" : "Dark mode enabled");
  };

  const handleReducedMotionToggle = () => {
    setReducedMotion(!reducedMotion);
    toast.success(reducedMotion ? "Animations enabled" : "Animations reduced");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border p-8">
        <div className="max-w-4xl">
          <div className="flex items-center gap-3 mb-2">
            <SettingsIcon className="w-6 h-6 text-primary" />
            <h1 className="text-3xl font-serif font-bold text-foreground">
              Settings
            </h1>
          </div>
          <p className="text-muted-foreground">
            Customize your Smart83 experience
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        <div className="max-w-4xl space-y-8">
          {/* Language & Localization */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-2">
                Language & Localization
              </h2>
              <p className="text-sm text-muted-foreground">
                Choose your preferred language and regional settings
              </p>
            </div>

            <Card className="p-6 space-y-6">
              {/* Language */}
              <div className="space-y-2">
                <label className="text-sm font-sans font-medium text-foreground">
                  Language
                </label>
                <Select value={language} onValueChange={handleLanguageChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="af">Afrikaans</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Changes the interface language across the entire app
                </p>
              </div>

              {/* Region */}
              <div className="space-y-2 border-t border-border pt-6">
                <label className="text-sm font-sans font-medium text-foreground">
                  Region
                </label>
                <Select defaultValue="za">
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select region" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="za">South Africa</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Affects currency, date format, and job listings
                </p>
              </div>
            </Card>
          </section>

          {/* Accessibility */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-2">
                Accessibility
              </h2>
              <p className="text-sm text-muted-foreground">
                Adjust display and interaction settings for your comfort
              </p>
            </div>

            <Card className="p-6 space-y-4">
              {/* Font Size */}
              <div className="space-y-2 pb-4 border-b border-border">
                <label className="text-sm font-sans font-medium text-foreground">
                  Font Size
                </label>
                <Select value={fontSize} onValueChange={handleFontSizeChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select font size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium (Default)</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                    <SelectItem value="extra-large">Extra Large</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Dark Mode */}
              <div className="flex items-center justify-between py-4 border-b border-border">
                <div className="flex-1">
                  <p className="font-sans font-medium text-foreground">
                    Dark Mode
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Easier on the eyes in low-light environments
                  </p>
                </div>
                <Switch
                  checked={darkMode}
                  onCheckedChange={handleDarkModeToggle}
                />
              </div>

              {/* Reduced Motion */}
              <div className="flex items-center justify-between py-4">
                <div className="flex-1">
                  <p className="font-sans font-medium text-foreground">
                    Reduce Motion
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Minimizes animations and transitions
                  </p>
                </div>
                <Switch
                  checked={reducedMotion}
                  onCheckedChange={handleReducedMotionToggle}
                />
              </div>
            </Card>
          </section>

          {/* Notifications */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-2">
                Notifications
              </h2>
              <p className="text-sm text-muted-foreground">
                Control how and when you receive updates
              </p>
            </div>

            <Card className="p-6 space-y-4">
              {/* Push Notifications */}
              <div className="flex items-center justify-between py-4 border-b border-border">
                <div className="flex-1">
                  <p className="font-sans font-medium text-foreground">
                    Push Notifications
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Real-time alerts for application updates
                  </p>
                </div>
                <Switch
                  checked={notifications}
                  onCheckedChange={handleNotificationsToggle}
                />
              </div>

              {/* Email Digest */}
              <div className="space-y-2 py-4 border-b border-border">
                <label className="text-sm font-sans font-medium text-foreground">
                  Email Digest
                </label>
                <Select value={emailDigest} onValueChange={setEmailDigest}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="never">Never</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Summary of new job matches and application updates
                </p>
              </div>

              {/* Application Updates */}
              <div className="flex items-center justify-between py-4">
                <div className="flex-1">
                  <p className="font-sans font-medium text-foreground">
                    Application Updates
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Notifications when employers view or respond to your
                    applications
                  </p>
                </div>
                <Switch defaultChecked={true} />
              </div>
            </Card>
          </section>

          {/* Performance */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-2">
                Performance
              </h2>
              <p className="text-sm text-muted-foreground">
                Optimize app performance based on your device
              </p>
            </div>

            <Card className="p-6 space-y-4">
              {/* Data Saver */}
              <div className="flex items-center justify-between py-4 border-b border-border">
                <div className="flex-1">
                  <p className="font-sans font-medium text-foreground">
                    Data Saver Mode
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Reduce data usage by limiting image quality
                  </p>
                </div>
                <Switch defaultChecked={false} />
              </div>

              {/* Offline Mode */}
              <div className="flex items-center justify-between py-4 border-b border-border">
                <div className="flex-1">
                  <p className="font-sans font-medium text-foreground">
                    Offline Mode
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Continue using the app without internet connection
                  </p>
                </div>
                <Switch defaultChecked={true} />
              </div>

              {/* Cache Management */}
              <div className="flex items-center justify-between py-4">
                <div className="flex-1">
                  <p className="font-sans font-medium text-foreground">
                    Storage Usage
                  </p>
                  <p className="text-sm text-muted-foreground">
                    ~45 MB of cached data on this device
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Clear Cache
                </Button>
              </div>
            </Card>
          </section>

          {/* About */}
          <section className="space-y-4 pt-8 border-t border-border">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-2">
                About
              </h2>
              <p className="text-sm text-muted-foreground">
                App information and legal
              </p>
            </div>

            <Card className="p-6 space-y-3">
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">
                  App Version
                </span>
                <span className="text-sm font-sans font-medium text-foreground">
                  1.0.0
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-muted-foreground">
                  Build Number
                </span>
                <span className="text-sm font-sans font-medium text-foreground">
                  2026.01.20
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-t border-border pt-3">
                <Button variant="link" size="sm" className="p-0">
                  Terms of Service
                </Button>
              </div>
              <div className="flex items-center justify-between py-2">
                <Button variant="link" size="sm" className="p-0">
                  Privacy Policy
                </Button>
              </div>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}
